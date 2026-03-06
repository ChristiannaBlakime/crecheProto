import { create } from 'zustand'
import type { User, Evaluation, NoteValue } from '@/types'
import * as authService from '@/services/auth'
import * as evalService from '@/services/evaluations'

interface AppState {
  // Auth
  currentUser: User | null
  login: (email: string, password: string) => boolean
  logout: () => void

  // Crèche sélectionnée
  selectedCrecheId: string
  setSelectedCrecheId: (id: string) => void

  // Évaluations
  evaluations: Evaluation[]
  loadEvaluations: () => void
  getDraft: (crecheId: string) => Evaluation | null
  createOrGetDraft: (crecheId: string) => Evaluation
  setNote: (evalId: string, indicateurId: string, note: NoteValue) => void
  setCommentaire: (evalId: string, indicateurId: string, text: string) => void
  submitEvaluation: (evalId: string) => void
  deleteEvaluation: (evalId: string) => void

  // Clé API (stockée en session, jamais en localStorage)
  apiKey: string
  setApiKey: (key: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  // ── Auth ──
  currentUser: authService.getCurrentUser(),

  login: (email, password) => {
    const user = authService.login(email, password)
    if (!user) return false
    set({ currentUser: user })
    return true
  },

  logout: () => {
    authService.logout()
    set({ currentUser: null })
  },

  // ── Navigation ──
  selectedCrecheId: 'c1',
  setSelectedCrecheId: (id) => set({ selectedCrecheId: id }),

  // ── Évaluations ──
  evaluations: evalService.getEvaluations(),

  loadEvaluations: () => set({ evaluations: evalService.getEvaluations() }),

  getDraft: (crecheId) => {
    return get().evaluations.find(e => e.crecheId === crecheId && e.statut === 'brouillon') ?? null
  },

  createOrGetDraft: (crecheId) => {
    const existing = get().getDraft(crecheId)
    if (existing) return existing
    const user = get().currentUser
    const draft = evalService.createDraftEvaluation(crecheId, user?.id ?? 'unknown')
    evalService.upsertEvaluation(draft)
    set(state => ({ evaluations: [...state.evaluations, draft] }))
    return draft
  },

  setNote: (evalId, indicateurId, note) => {
    const eval_ = get().evaluations.find(e => e.id === evalId)
    if (!eval_) return
    const updated = evalService.setNote(eval_, indicateurId, note)
    evalService.upsertEvaluation(updated)
    set(state => ({
      evaluations: state.evaluations.map(e => (e.id === evalId ? updated : e)),
    }))
  },

  setCommentaire: (evalId, indicateurId, text) => {
    const eval_ = get().evaluations.find(e => e.id === evalId)
    if (!eval_) return
    const updated = evalService.setCommentaire(eval_, indicateurId, text)
    evalService.upsertEvaluation(updated)
    set(state => ({
      evaluations: state.evaluations.map(e => (e.id === evalId ? updated : e)),
    }))
  },

  submitEvaluation: (evalId) => {
    const eval_ = get().evaluations.find(e => e.id === evalId)
    if (!eval_) return
    const updated = { ...eval_, statut: 'soumis' as const }
    evalService.upsertEvaluation(updated)
    set(state => ({
      evaluations: state.evaluations.map(e => (e.id === evalId ? updated : e)),
    }))
  },

  deleteEvaluation: (evalId) => {
    evalService.deleteEvaluation(evalId)
    set(state => ({ evaluations: state.evaluations.filter(e => e.id !== evalId) }))
  },

  // ── API Key ──
  apiKey: sessionStorage.getItem('crechendo_apikey') ?? '',
  setApiKey: (key) => {
    sessionStorage.setItem('crechendo_apikey', key)
    set({ apiKey: key })
  },
}))
