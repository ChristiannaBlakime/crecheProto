import type { AIAnalysisRequest, AIAnalysisResult } from '@/types'
import { MODULES } from '@/data/referentiel'
import { computeModuleScore, getScoreLabel } from '@/lib/scoring'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

const API_URL = 'https://api.anthropic.com/v1/messages'

function buildPrompt(req: AIAnalysisRequest): string {
  const lines = MODULES.map(mod => {
    const ms = computeModuleScore(mod, req.notes)
    const critiques = mod.indicateurs
      .filter(ind => {
        const n = req.notes[ind.id]
        return n !== undefined && n <= 1
      })
      .map(i => `• ${i.label} (réf. ${i.reference})`)
    return [
      `${mod.icon} ${mod.label} : ${ms.score}/100 — ${getScoreLabel(ms.score)} (${ms.completion}% complété)`,
      critiques.length ? `  Points critiques :\n  ${critiques.join('\n  ')}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  })

  return `Voici les scores qualité de la micro-crèche "${req.creche.nom}" (${req.creche.adresse}).

${lines.join('\n\n')}

Score global : ${req.scores.globalScore}/100

Réponds en JSON pur (sans balise markdown) avec exactement cette structure :
{
  "synthese": "string (2 phrases max)",
  "actionsprioritaires": [
    { "titre": "string", "detail": "string", "reference": "string", "urgence": "critique|important|recommande" }
  ],
  "pointPositif": "string (1 phrase)",
  "generatedAt": "string ISO"
}

Les actions doivent être classées par urgence décroissante. Maximum 4 actions.`
}

export async function analyzeWithAI(
  req: AIAnalysisRequest,
  apiKey: string,
): Promise<AIAnalysisResult> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: `Tu es un expert qualité spécialisé dans les établissements d'accueil de la petite enfance (EAPE) en France. 
Tu maîtrises le cadre réglementaire (décrets PSE, DDCS, PMI, CAF, Code de la santé publique) et les bonnes pratiques métier.
Réponds toujours en français, de façon structurée, bienveillante et actionnable.
Tu dois répondre UNIQUEMENT en JSON valide, sans aucun texte autour.`,
      messages: [{ role: 'user', content: buildPrompt(req) }],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`API Anthropic erreur ${response.status}: ${err}`)
  }

  const data = await response.json()
  const raw = data.content
    ?.map((b: { type: string; text?: string }) => b.text ?? '')
    .join('')
    .trim()

  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
  const parsed = JSON.parse(cleaned) as AIAnalysisResult
  parsed.generatedAt = format(new Date(), "d MMMM yyyy 'à' HH:mm", { locale: fr })
  return parsed
}
