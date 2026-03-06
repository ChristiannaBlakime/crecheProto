import type { Module, NotesMap, ModuleScore, CrecheScore, NoteValue } from '@/types'
import { MODULES } from '@/data/referentiel'

export const MAX_NOTE: NoteValue = 3

export function computeModuleScore(module: Module, notes: NotesMap): ModuleScore {
  let weightedSum = 0
  let totalWeight = 0
  let notedCount = 0

  for (const ind of module.indicateurs) {
    const note = notes[ind.id]
    if (note !== undefined) {
      weightedSum += (note / MAX_NOTE) * 100 * ind.poids
      totalWeight += ind.poids
      notedCount++
    }
  }

  const score = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0
  const completion = Math.round((notedCount / module.indicateurs.length) * 100)

  return {
    moduleId: module.id,
    score,
    label: getScoreLabel(score),
    completion,
  }
}

export function computeCrecheScore(crecheId: string, notes: NotesMap, date: string): CrecheScore {
  const moduleScores: Record<string, ModuleScore> = {}

  for (const module of MODULES) {
    moduleScores[module.id] = computeModuleScore(module, notes)
  }

  const scored = Object.values(moduleScores).filter(ms => ms.completion > 0)
  const globalScore =
    scored.length > 0
      ? Math.round(scored.reduce((sum, ms) => sum + ms.score, 0) / scored.length)
      : 0

  return { crecheId, globalScore, moduleScores, evaluationDate: date }
}

export function getScoreColor(score: number): string {
  if (score >= 85) return '#1db37a'
  if (score >= 65) return '#f5a623'
  if (score >= 45) return '#e07b30'
  return '#c0392b'
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return 'Conforme'
  if (score >= 65) return 'Acceptable'
  if (score >= 45) return 'À améliorer'
  return 'Non conforme'
}

export function isAlert(score: number): boolean {
  return score < 50
}
