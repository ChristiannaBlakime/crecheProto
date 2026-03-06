import type { User, UserRole } from '@/types'

const STORAGE_KEY = 'crechendo_auth'

// Utilisateurs de démo — en production, remplacer par un vrai backend
const DEMO_USERS: (User & { password: string })[] = [
  {
    id: 'u1',
    nom: 'Administrateur',
    prenom: 'Réseau',
    email: 'admin@crechendo.fr',
    password: 'admin2024',
    role: 'admin',
    crecheIds: [],
  },
  {
    id: 'u2',
    nom: 'Leclerc',
    prenom: 'Camille',
    email: 'coordinatrice@crechendo.fr',
    password: 'coord2024',
    role: 'coordinatrice',
    crecheIds: [],
  },
  {
    id: 'u3',
    nom: 'Dupont',
    prenom: 'Marie',
    email: 'marie.dupont@crechendo.fr',
    password: 'resp2024',
    role: 'responsable',
    crecheIds: ['c1'],
  },
]

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrateur réseau',
  coordinatrice: 'Coordinatrice',
  responsable: 'Responsable de crèche',
}

export function login(email: string, password: string): User | null {
  const found = DEMO_USERS.find(u => u.email === email && u.password === password)
  if (!found) return null
  const { password: _pw, ...user } = found
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  return user
}

export function logout(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function getCurrentUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function canAccessCreche(user: User, crecheId: string): boolean {
  if (user.role === 'admin' || user.role === 'coordinatrice') return true
  return user.crecheIds.includes(crecheId)
}
