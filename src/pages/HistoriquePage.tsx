import { CRECHES, MODULES } from '@/data/referentiel'
import { useAppStore } from '@/store/useAppStore'
import { computeCrecheScore, getScoreColor } from '@/lib/scoring'
import { Card, ScoreBadge, Button, PageHeader } from '@/components/ui'
import { CrecheSelector } from '@/components/modules/CrecheSelector'
import { exportEvaluationPDF } from '@/services/pdf'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export function HistoriquePage() {
  const { selectedCrecheId, evaluations, deleteEvaluation } = useAppStore()
  const creche = CRECHES.find(c => c.id === selectedCrecheId)!

  const crecheEvals = evaluations
    .filter(e => e.crecheId === selectedCrecheId)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <PageHeader
        label="Historique"
        title="Suivi des évaluations"
        actions={<CrecheSelector />}
      />

      {crecheEvals.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>◷</div>
          <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 20, marginBottom: 8 }}>
            Aucune évaluation enregistrée
          </div>
          <div style={{ color: '#9a8a7a', fontSize: 13 }}>
            Lancez une première évaluation depuis la page Évaluation
          </div>
        </Card>
      ) : (
        crecheEvals.map(ev => {
          const score = computeCrecheScore(ev.crecheId, ev.notes, ev.date)
          const notedCount = Object.keys(ev.notes).length
          const totalCount = MODULES.flatMap(m => m.indicateurs).length

          return (
            <Card key={ev.id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>
                      {format(new Date(ev.date), 'd MMMM yyyy', { locale: fr })}
                    </span>
                    <span style={{
                      padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                      background: ev.statut === 'brouillon' ? '#f5a62322' : '#1db37a22',
                      color: ev.statut === 'brouillon' ? '#f5a623' : '#1db37a',
                    }}>
                      {ev.statut === 'brouillon' ? '○ Brouillon' : '✓ Soumis'}
                    </span>
                    <span style={{ fontSize: 12, color: '#9a8a7a' }}>
                      {notedCount}/{totalCount} indicateurs
                    </span>
                  </div>

                  {/* Mini scores par module */}
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {MODULES.map(mod => {
                      const ms = score.moduleScores[mod.id]
                      return (
                        <div key={mod.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                          <span>{mod.icon}</span>
                          <span style={{ fontWeight: 700, color: getScoreColor(ms.score) }}>{ms.score}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: getScoreColor(score.globalScore) }}>
                      {score.globalScore}
                    </div>
                    <ScoreBadge score={score.globalScore} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <Button size="sm" variant="secondary" onClick={() => exportEvaluationPDF(creche, ev, score)}>
                      📄 PDF
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => {
                      if (confirm('Supprimer cette évaluation ?')) deleteEvaluation(ev.id)
                    }}>
                      🗑 Suppr.
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )
        })
      )}
    </div>
  )
}
