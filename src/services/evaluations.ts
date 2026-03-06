import type { Evaluation, NotesMap, NoteValue } from '@/types'
import { format } from 'date-fns'

const STORAGE_KEY = 'crechendo_evaluations'

function loadAll(): Evaluation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Evaluation[]) : []
  } catch {
    return []
  }
}

function saveAll(evals: Evaluation[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evals))
}

export function getEvaluations(crecheId?: string): Evaluation[] {
  const all = loadAll()
  return crecheId ? all.filter(e => e.crecheId === crecheId) : all
}

export function getLatestEvaluation(crecheId: string): Evaluation | null {
  const evals = getEvaluations(crecheId)
  if (evals.length === 0) return null
  return evals.sort((a, b) => b.date.localeCompare(a.date))[0]
}

export function upsertEvaluation(evaluation: Evaluation): Evaluation {
  const all = loadAll()
  const idx = all.findIndex(e => e.id === evaluation.id)
  if (idx >= 0) {
    all[idx] = evaluation
  } else {
    all.push(evaluation)
  }
  saveAll(all)
  return evaluation
}

export function deleteEvaluation(id: string): void {
  saveAll(loadAll().filter(e => e.id !== id))
}

export function createDraftEvaluation(crecheId: string, evaluateurId: string): Evaluation {
  return {
    id: `eval_${Date.now()}`,
    crecheId,
    date: format(new Date(), 'yyyy-MM-dd'),
    evaluateurId,
    notes: {} as NotesMap,
    commentaires: {},
    statut: 'brouillon',
  }
}

export function setNote(eval_: Evaluation, indicateurId: string, note: NoteValue): Evaluation {
  return { ...eval_, notes: { ...eval_.notes, [indicateurId]: note } }
}

export function setCommentaire(eval_: Evaluation, indicateurId: string, text: string): Evaluation {
  return { ...eval_, commentaires: { ...eval_.commentaires, [indicateurId]: text } }
}
