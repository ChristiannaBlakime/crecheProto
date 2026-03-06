import type { Creche, Module } from '@/types'

export const CRECHES: Creche[] = [
  { id: 'c1', nom: 'Les Petits Pas', adresse: '12 rue des Lilas, Cesson-Sévigné', capacite: 15, responsable: 'Marie Dupont' },
  { id: 'c2', nom: 'Arc-en-Ciel', adresse: '5 allée des Charmes, Rennes', capacite: 12, responsable: 'Julie Bernard' },
  { id: 'c3', nom: 'Le Jardin Secret', adresse: '3 impasse des Roses, Cesson-Sévigné', capacite: 15, responsable: 'Sophie Martin' },
  { id: 'c4', nom: 'Les Lucioles', adresse: '8 rue du Moulin, Saint-Grégoire', capacite: 10, responsable: 'Claire Lebrun' },
  { id: 'c5', nom: "Bout'chou", adresse: '21 av. de la Forêt, Bruz', capacite: 12, responsable: 'Isabelle Morin' },
]

export const MODULES: Module[] = [
  {
    id: 'conformite',
    label: 'Conformité réglementaire',
    icon: '⚖️',
    color: '#1a6b5a',
    indicateurs: [
      { id: 'c_01', label: "Taux d'encadrement (1 pro / 5 enfants < 18 mois)", poids: 20, reference: 'PSU / DDCS', description: "Vérifier les plannings et présences effectives chaque jour d'accueil." },
      { id: 'c_02', label: 'Qualifications personnel (CAP AEPE, DE EJE)', poids: 15, reference: 'Décret 2021-1131', description: 'Copie des diplômes présente dans les dossiers RH.' },
      { id: 'c_03', label: "Projet d'établissement à jour (< 5 ans)", poids: 10, reference: 'Art. L2324-1 CSP' },
      { id: 'c_04', label: 'Protocoles sanitaires affichés & datés', poids: 10, reference: 'Avis HCSP' },
      { id: 'c_05', label: 'Registre sécurité incendie tenu', poids: 10, reference: 'ERP 5e catégorie' },
      { id: 'c_06', label: 'Agrément PMI valide', poids: 20, reference: 'Conseil Départemental 35' },
      { id: 'c_07', label: 'Affichage obligatoire complet', poids: 8, reference: 'Code du travail' },
      { id: 'c_08', label: 'DUERP mis à jour (annuel)', poids: 7, reference: 'Art. R4121-1' },
    ],
  },
  {
    id: 'pratiques',
    label: 'Pratiques professionnelles',
    icon: '👶',
    color: '#2d6a9f',
    indicateurs: [
      { id: 'p_01', label: "Protocole d'accueil individualisé (PAI) formalisé", poids: 15, reference: 'Circulaire 2003' },
      { id: 'p_02', label: 'Transmissions quotidiennes aux familles', poids: 12, reference: "Charte qualité interne" },
      { id: 'p_03', label: "Activités d'éveil planifiées hebdo", poids: 10, reference: 'PSPE 2022' },
      { id: 'p_04', label: 'Respect des rythmes individuels', poids: 15, reference: 'Neurosciences pédiatriques' },
      { id: 'p_05', label: 'Formation continue du personnel (14h/an)', poids: 12, reference: "Plan formation Crèche'n'do" },
      { id: 'p_06', label: 'Réunions équipe pluridisciplinaires (mensuel)', poids: 10, reference: 'Bonnes pratiques CNAF' },
      { id: 'p_07', label: 'Accompagnement séparations / adaptation', poids: 13, reference: 'Protocole interne' },
      { id: 'p_08', label: 'Continuité de direction assurée', poids: 13, reference: 'Décret EJE' },
    ],
  },
  {
    id: 'securite',
    label: 'Sécurité & santé',
    icon: '🛡️',
    color: '#8b3a3a',
    indicateurs: [
      { id: 's_01', label: "Exercices d'évacuation (2/an)", poids: 15, reference: 'ERP / SDIS' },
      { id: 's_02', label: 'Contrôles équipements & mobilier (trimestriel)', poids: 12, reference: 'Norme EN 1176' },
      { id: 's_03', label: 'Trousse de secours complète & vérifiée', poids: 10, reference: 'Code du travail' },
      { id: 's_04', label: 'Personnel formé gestes urgence (PSC1/SST)', poids: 18, reference: 'INRS' },
      { id: 's_05', label: 'Protocoles médicaments & PAI signés médecin', poids: 15, reference: 'Décret EJE' },
      { id: 's_06', label: 'Signalements incidents / accidents tracés', poids: 15, reference: 'Réglementation DDCS' },
      { id: 's_07', label: 'Hygiène alimentaire HACCP appliquée', poids: 15, reference: 'Règlement CE 852/2004' },
    ],
  },
  {
    id: 'familles',
    label: 'Relation familles',
    icon: '👨‍👩‍👧',
    color: '#5a3d8a',
    indicateurs: [
      { id: 'f_01', label: "Contrat d'accueil signé & à jour", poids: 20, reference: 'PSU / CAF' },
      { id: 'f_02', label: "Livret d'accueil remis", poids: 10, reference: 'Charte qualité' },
      { id: 'f_03', label: 'Recueil satisfaction familles (annuel)', poids: 15, reference: 'Démarche qualité interne' },
      { id: 'f_04', label: 'Conseil de crèche organisé (2/an)', poids: 12, reference: 'Art. R2324-25 CSP' },
      { id: 'f_05', label: 'Procédure de réclamation affichée', poids: 13, reference: 'Code du travail' },
      { id: 'f_06', label: 'Communication numérique active (app/cahier)', poids: 10, reference: 'Pratiques métier' },
      { id: 'f_07', label: 'Réunion parents organisée (1/an min.)', poids: 20, reference: 'Bonnes pratiques CNAF' },
    ],
  },
]

export const MODULES_MAP = Object.fromEntries(MODULES.map(m => [m.id, m]))
