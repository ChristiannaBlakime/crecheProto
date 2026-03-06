import { useState } from 'react'
import { CRECHES, MODULES } from '@/data/referentiel'
import { useCrecheScore } from '@/hooks/useScores'
import { useAppStore } from '@/store/useAppStore'
import { NOTE_LABELS } from '@/types'
import type { NoteValue } from '@/types'
import {
  Card, GaugeCircle, ScoreBadge, NoteSelector, Button, PageHeader,
} from '@/components/ui'
import { CrecheSelector } from '@/components/modules/CrecheSelector'
import { exportEvaluationPDF } from '@/services/pdf'
import { computeCrecheScore } from '@/lib/scoring'

export function AuditPage() {
  const [activeModuleId, setActiveModuleId] = useState(MODULES[0].id)
  const [showCommentaire, setShowCommentaire] = useState<string | null>(null)

  const { selectedCrecheId, createOrGetDraft, setNote, setCommentaire, submitEvaluation, evaluations } = useAppStore()
  const crecheScore = useCrecheScore(selectedCrecheId)
  const creche = CRECHES.find(c => c.id === selectedCrecheId)!

  const draft = evaluations.find(e => e.crecheId === selectedCrecheId && e.statut === 'brouillon')
    ?? createOrGetDraft(selectedCrecheId)

  const activeModule = MODULES.find(m => m.id === activeModuleId)!
  const moduleScore = crecheScore.moduleScores[activeModuleId]

  const noteColors = { 0: '#c0392b', 1: '#e07b30', 2: '#f5a623', 3: '#1db37a' }

  const handleExport = () => {
    const score = computeCrecheScore(selectedCrecheId, draft.notes, draft.date)
    exportEvaluationPDF(creche, draft, score)
  }

  return (
    <div>
      <PageHeader
        label="Évaluation"
        title="Grille d'audit"
        actions={
          <div style={{ display: 'flex', gap: 10 }}>
            <CrecheSelector />
            <Button variant="secondary" size="sm" onClick={handleExport}>📄 Exporter PDF</Button>
            <Button size="sm" onClick={() => submitEvaluation(draft.id)}>
              {draft.statut === 'brouillon' ? '✓ Soumettre' : '✓ Soumis'}
            </Button>
          </div>
        }
      />

      {/* Status bar */}
      <div style={{
        display: 'flex', gap: 16, alignItems: 'center',
        marginBottom: 20, padding: '12px 16px',
        background: '#fff', borderRadius: 10,
        border: '1px solid #e8e4df', fontSize: 13,
      }}>
        <span style={{
          padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600,
          background: draft.statut === 'brouillon' ? '#f5a62322' : '#1db37a22',
          color: draft.statut === 'brouillon' ? '#f5a623' : '#1db37a',
        }}>
          {draft.statut === 'brouillon' ? '○ Brouillon' : '✓ Soumis'}
        </span>
        <span style={{ color: '#7a6a5a' }}>Évaluation du {draft.date}</span>
        <span style={{ color: '#7a6a5a' }}>·</span>
        <span style={{ color: '#7a6a5a' }}>
          {Object.keys(draft.notes).length} / {MODULES.flatMap(m => m.indicateurs).length} indicateurs notés
        </span>
      </div>

      {/* Module tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {MODULES.map(mod => {
          const ms = crecheScore.moduleScores[mod.id]
          const isActive = mod.id === activeModuleId
          return (
            <button
              key={mod.id}
              onClick={() => setActiveModuleId(mod.id)}
              style={{
                padding: '8px 16px', borderRadius: 8, border: 'none',
                cursor: 'pointer', fontSize: 13, fontWeight: 600,
                background: isActive ? mod.color : '#e8e4df',
                color: isActive ? '#fff' : '#666',
                transition: 'all 0.12s', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {mod.icon} {mod.label}
              {ms && ms.completion > 0 && (
                <span style={{
                  padding: '1px 6px', borderRadius: 10, fontSize: 10,
                  background: isActive ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.08)',
                }}>
                  {ms.score}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Module header */}
      <Card accent={activeModule.color} style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14 }}>
        <GaugeCircle score={moduleScore?.score ?? 0} size={68} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 20 }}>
            {activeModule.label}
          </div>
          <div style={{ fontSize: 12, color: '#9a8a7a', marginTop: 4 }}>
            {activeModule.indicateurs.length} indicateurs · pondérés selon exigences normatives
          </div>
        </div>
        <ScoreBadge score={moduleScore?.score ?? 0} size="md" />
      </Card>

      {/* Légende */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
        {([0, 1, 2, 3] as NoteValue[]).map(n => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#7a6a5a' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: noteColors[n] }} />
            {n} – {NOTE_LABELS[n]}
          </div>
        ))}
      </div>

      {/* Indicateurs */}
      {activeModule.indicateurs.map(ind => {
        const note = draft.notes[ind.id]
        const commentaire = draft.commentaires[ind.id] ?? ''
        const borderColor = note !== undefined ? noteColors[note] : '#e8e4df'

        return (
          <div
            key={ind.id}
            style={{
              background: '#fff', borderRadius: 10, padding: 16, marginBottom: 8,
              borderLeft: `3px solid ${borderColor}`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{ind.label}</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: '#9a8a7a', background: '#f0ece8', padding: '2px 8px', borderRadius: 4 }}>
                    📋 {ind.reference}
                  </span>
                  <span style={{ fontSize: 11, color: '#9a8a7a' }}>Poids : {ind.poids}%</span>
                  {ind.description && (
                    <span style={{ fontSize: 11, color: '#9a8a7a' }}>ℹ️ {ind.description}</span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                <NoteSelector
                  value={note}
                  onChange={n => setNote(draft.id, ind.id, n)}
                />
                <button
                  onClick={() => setShowCommentaire(showCommentaire === ind.id ? null : ind.id)}
                  style={{
                    fontSize: 11, color: commentaire ? '#2d6a9f' : '#aaa',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {commentaire ? '✎ Commentaire' : '+ Commentaire'}
                </button>
              </div>
            </div>
            {showCommentaire === ind.id && (
              <textarea
                value={commentaire}
                onChange={e => setCommentaire(draft.id, ind.id, e.target.value)}
                placeholder="Ajouter une observation..."
                style={{
                  width: '100%', marginTop: 10, padding: '8px 10px',
                  borderRadius: 6, border: '1px solid #d8d0c8',
                  fontSize: 12, fontFamily: 'inherit', resize: 'vertical',
                  minHeight: 56, boxSizing: 'border-box', color: '#2a2420',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
