import { useMemo } from 'react'
import { CRECHES, MODULES } from '@/data/referentiel'
import { computeCrecheScore, isAlert } from '@/lib/scoring'
import { useAppStore } from '@/store/useAppStore'
import type { CrecheScore } from '@/types'

export function useCrecheScore(crecheId: string): CrecheScore {
  const evaluations = useAppStore(s => s.evaluations)

  return useMemo(() => {
    const latest = evaluations
      .filter(e => e.crecheId === crecheId && e.statut !== 'brouillon')
      .sort((a, b) => b.date.localeCompare(a.date))[0]

    const draft = evaluations.find(e => e.crecheId === crecheId && e.statut === 'brouillon')
    const notes = (latest ?? draft)?.notes ?? {}

    return computeCrecheScore(crecheId, notes, latest?.date ?? new Date().toISOString().split('T')[0])
  }, [evaluations, crecheId])
}

export function useAllCrecheScores(): CrecheScore[] {
  const evaluations = useAppStore(s => s.evaluations)

  return useMemo(
    () => CRECHES.map(c => {
      const latest = evaluations
        .filter(e => e.crecheId === c.id && e.statut !== 'brouillon')
        .sort((a, b) => b.date.localeCompare(a.date))[0]
      const draft = evaluations.find(e => e.crecheId === c.id && e.statut === 'brouillon')
      const notes = (latest ?? draft)?.notes ?? {}
      return computeCrecheScore(c.id, notes, latest?.date ?? '')
    }),
    [evaluations],
  )
}

export function useAlerts() {
  const scores = useAllCrecheScores()

  return useMemo(() => {
    return scores.flatMap(cs => {
      const creche = CRECHES.find(c => c.id === cs.crecheId)!
      return Object.entries(cs.moduleScores)
        .filter(([, ms]) => isAlert(ms.score))
        .map(([moduleId, ms]) => ({
          creche,
          module: MODULES.find(m => m.id === moduleId)!,
          score: ms.score,
        }))
    })
  }, [scores])
}
