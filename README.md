# Crèche'n'do — Logiciel qualité & conformité

Application de pilotage qualité pour le réseau de micro-crèches Crèche'n'do.

## Stack technique

- **React 18** + **Vite** + **TypeScript**
- **Zustand** — state management
- **React Router v6** — navigation
- **jsPDF + jspdf-autotable** — export PDF
- **Recharts** — graphiques (historique)
- **date-fns** — manipulation des dates

## Installation

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:5173`

## Structure du projet

```
src/
├── types/          # Interfaces TypeScript (Indicateur, Evaluation, User…)
├── data/
│   └── referentiel.ts    # Crèches, modules, indicateurs (source de vérité)
├── lib/
│   └── scoring.ts        # Fonctions de calcul des scores
├── services/
│   ├── auth.ts           # Auth (localStorage, comptes démo)
│   ├── evaluations.ts    # CRUD évaluations (localStorage)
│   ├── ai.ts             # Appel API Anthropic
│   └── pdf.ts            # Export PDF (jsPDF)
├── store/
│   └── useAppStore.ts    # Store Zustand global
├── hooks/
│   └── useScores.ts      # Hooks de calcul de scores
├── components/
│   ├── ui/               # Primitives UI (Card, Button, Gauge…)
│   ├── layout/           # AppLayout (sidebar + routing)
│   └── modules/          # Composants métier (CrecheSelector…)
└── pages/
    ├── LoginPage.tsx
    ├── DashboardPage.tsx
    ├── ReseauPage.tsx
    ├── AuditPage.tsx
    ├── AlertesPage.tsx
    ├── AnalysePage.tsx
    └── HistoriquePage.tsx
```

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin réseau | admin@crechendo.fr | admin2024 |
| Coordinatrice | coordinatrice@crechendo.fr | coord2024 |
| Responsable | marie.dupont@crechendo.fr | resp2024 |

## Module IA

Pour utiliser l'analyse IA, vous avez besoin d'une clé API Anthropic (`sk-ant-...`).
- Sur la page "Analyse IA", cliquer sur "🔑 Clé API"
- Entrer votre clé (stockée en `sessionStorage`, jamais persistée)

> ⚠️ En production, les appels API doivent passer par un backend pour ne pas exposer la clé côté client.

## Système de scoring

Chaque indicateur est noté de 0 à 3 :
- **0** — Non conforme
- **1** — Partiel
- **2** — Acceptable  
- **3** — Conforme

Le score d'un module = moyenne pondérée des notes × (poids de l'indicateur / somme des poids).

Le score global = moyenne des scores modules (uniquement ceux avec au moins un indicateur noté).

Seuils :
- ≥ 85 → Conforme (vert)
- ≥ 65 → Acceptable (orange)
- ≥ 45 → À améliorer (rouge-orange)
- < 45 → Non conforme (rouge) → **Alerte déclenchée**

## Ajouter un module ou un indicateur

Éditer `src/data/referentiel.ts` — ajouter dans le tableau `MODULES` :

```typescript
{
  id: 'mon_module',
  label: 'Mon nouveau module',
  icon: '📋',
  color: '#2d6a9f',
  indicateurs: [
    { id: 'm_01', label: 'Mon indicateur', poids: 50, reference: 'Art. XXX' },
    { id: 'm_02', label: 'Autre indicateur', poids: 50, reference: 'Décret YYY' },
  ],
}
```

Les poids d'un module doivent toujours sommer à 100.

## Roadmap

- [ ] Backend Node.js + PostgreSQL (persistance réelle)
- [ ] Historique avec courbes de progression (Recharts)
- [ ] Export Excel du tableau réseau
- [ ] Notifications email sur alertes
- [ ] Comparaison inter-campagnes d'audit
- [ ] Module plan d'action avec suivi des tâches
