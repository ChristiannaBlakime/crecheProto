import { useState } from 'react'
import { CRECHES, MODULES } from '@/data/referentiel'
import { useCrecheScore } from '@/hooks/useScores'
import { useAppStore } from '@/store/useAppStore'
import { analyzeWithAI } from '@/services/ai'
import type { AIAnalysisResult } from '@/types'
import { Card, GaugeCircle, ProgressBar, Button, PageHeader } from '@/components/ui'
import { CrecheSelector } from '@/components/modules/CrecheSelector'

const URGENCE_STYLE = {
  critique: { bg: '#c0392b11', border: '#c0392b44', dot: '#c0392b', label: 'Critique' },
  important: { bg: '#e07b3011', border: '#e07b3044', dot: '#e07b30', label: 'Important' },
  recommande: { bg: '#1db37a11', border: '#1db37a44', dot: '#1db37a', label: 'Recommandé' },
}

export function AnalysePage() {
  const { selectedCrecheId, apiKey, setApiKey, evaluations } = useAppStore()
  const crecheScore = useCrecheScore(selectedCrecheId)
  const creche = CRECHES.find(c => c.id === selectedCrecheId)!

  const [result, setResult] = useState<AIAnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [keyDraft, setKeyDraft] = useState(apiKey)

  const latestNotes = evaluations
    .filter(e => e.crecheId === selectedCrecheId)
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.notes ?? {}

  const handleAnalyze = async () => {
    if (!apiKey) { setShowKeyInput(true); return }
    setLoading(true)
    setError(null)
    try {
      const res = await analyzeWithAI(
        { creche, scores: crecheScore, modules: MODULES, notes: latestNotes },
        apiKey,
      )
      setResult(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    }
    setLoading(false)
  }

  return (
    <div>
      <PageHeader
        label="Intelligence artificielle"
        title="Analyse & recommandations"
        actions={<CrecheSelector />}
      />

      {/* Config clé API */}
      <Card dark style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 18, color: '#f5f2ee', marginBottom: 4 }}>
              ✦ Analyse intelligente par Claude
            </div>
            <div style={{ color: '#9a8a7a', fontSize: 13 }}>
              Génère un plan d'action priorisé basé sur les scores de conformité et les exigences réglementaires.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowKeyInput(!showKeyInput)}
              style={{ color: '#c8a96e', borderColor: '#c8a96e44' }}
            >
              🔑 Clé API
            </Button>
            <Button onClick={handleAnalyze} disabled={loading}>
              {loading ? '⌛ Analyse…' : '✦ Analyser'}
            </Button>
          </div>
        </div>

        {showKeyInput && (
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <input
              type="password"
              value={keyDraft}
              onChange={e => setKeyDraft(e.target.value)}
              placeholder="sk-ant-..."
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 6,
                border: '1px solid #3a2a1a', background: '#2a1a10',
                color: '#f5f2ee', fontSize: 13, fontFamily: 'monospace',
              }}
            />
            <Button size="sm" onClick={() => { setApiKey(keyDraft); setShowKeyInput(false) }}>
              Enregistrer
            </Button>
          </div>
        )}
      </Card>

      {error && (
        <div style={{ padding: '12px 16px', background: '#c0392b11', border: '1px solid #c0392b44', borderRadius: 8, marginBottom: 16, color: '#8b2020', fontSize: 13 }}>
          ⚠️ {error}
        </div>
      )}

      {loading && (
        <Card style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⌛</div>
          <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 18 }}>Analyse en cours…</div>
          <div style={{ color: '#9a8a7a', marginTop: 8, fontSize: 13 }}>
            Claude analyse les {Object.keys(latestNotes).length} indicateurs évalués
          </div>
        </Card>
      )}

      {result && !loading && (
        <div>
          {/* Synthèse */}
          <Card accent="#c8a96e" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 18 }}>✦</span>
              <span style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 17 }}>
                Synthèse — {creche.nom}
              </span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: '#9a8a7a' }}>
                Généré {result.generatedAt}
              </span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: '#2a2420', margin: 0 }}>
              {result.synthese}
            </p>
          </Card>

          {/* Actions prioritaires */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>🎯 Actions prioritaires</div>
            {result.actionsprioritaires.map((action, i) => {
              const s = URGENCE_STYLE[action.urgence]
              return (
                <div key={i} style={{
                  background: s.bg, border: `1px solid ${s.border}`,
                  borderRadius: 10, padding: '14px 16px', marginBottom: 8,
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.dot, marginTop: 5, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                        {action.titre}
                        <span style={{ marginLeft: 8, padding: '1px 8px', borderRadius: 10, fontSize: 10, fontWeight: 600, background: s.dot + '22', color: s.dot }}>
                          {s.label}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#4a3a2a', lineHeight: 1.6 }}>{action.detail}</div>
                      <div style={{ fontSize: 11, color: '#9a8a7a', marginTop: 6 }}>📋 {action.reference}</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Point positif */}
          <Card style={{ background: '#1db37a11', border: '1px solid #1db37a44' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20 }}>🌟</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#1db37a', marginBottom: 4 }}>Point positif</div>
                <div style={{ fontSize: 13, color: '#1a4a2a' }}>{result.pointPositif}</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Scores recap */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 20 }}>
        {MODULES.map(mod => {
          const ms = crecheScore.moduleScores[mod.id]
          return (
            <Card key={mod.id} accent={mod.color}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 22 }}>{mod.icon}</span>
                <GaugeCircle score={ms?.score ?? 0} size={44} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{mod.label}</div>
              <ProgressBar score={ms?.score ?? 0} />
            </Card>
          )
        })}
      </div>
    </div>
  )
}
