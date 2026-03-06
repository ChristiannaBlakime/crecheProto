// ─── Domaine métier ───────────────────────────────────────────────────────────

export type NoteValue = 0 | 1 | 2 | 3

export const NOTE_LABELS: Record<NoteValue, string> = {
  0: 'Non conforme',
  1: 'Partiel',
  2: 'Acceptable',
  3: 'Conforme',
}

export const NOTE_COLORS: Record<NoteValue, string> = {
  0: '#c0392b',
  1: '#e07b30',
  2: '#f5a623',
  3: '#1db37a',
}

export interface Indicateur {
  id: string
  label: string
  /** Poids relatif dans le module (somme = 100) */
  poids: number
  reference: string
  description?: string
}

export interface Module {
  id: string
  label: string
  icon: string
  color: string
  indicateurs: Indicateur[]
}

export interface Creche {
  id: string
  nom: string
  adresse: string
  capacite: number
  responsable: string
}

// ─── Évaluations ─────────────────────────────────────────────────────────────

/** notes[indicateurId] = NoteValue */
export type NotesMap = Record<string, NoteValue>

export interface Evaluation {
  id: string
  crecheId: string
  /** ISO date string */
  date: string
  evaluateurId: string
  notes: NotesMap
  commentaires: Record<string, string>
  statut: 'brouillon' | 'soumis' | 'valide'
}

// ─── Scores calculés ─────────────────────────────────────────────────────────

export interface ModuleScore {
  moduleId: string
  score: number
  label: string
  completion: number // % d'indicateurs notés
}

export interface CrecheScore {
  crecheId: string
  globalScore: number
  moduleScores: Record<string, ModuleScore>
  evaluationDate: string
}

// ─── Auth (localStorage) ─────────────────────────────────────────────────────

export type UserRole = 'admin' | 'coordinatrice' | 'responsable'

export interface User {
  id: string
  nom: string
  prenom: string
  email: string
  role: UserRole
  /** IDs des crèches accessibles (vide = toutes pour admin) */
  crecheIds: string[]
}

// ─── IA ───────────────────────────────────────────────────────────────────────

export interface AIAnalysisRequest {
  creche: Creche
  scores: CrecheScore
  modules: Module[]
  notes: NotesMap
}

export interface AIAnalysisResult {
  synthese: string
  actionsprioritaires: Array<{
    titre: string
    detail: string
    reference: string
    urgence: 'critique' | 'important' | 'recommande'
  }>
  pointPositif: string
  generatedAt: string
}
