import { useNavigate } from 'react-router-dom'
import { useAlerts } from '@/hooks/useScores'
import { useAppStore } from '@/store/useAppStore'
import { Card, ScoreBadge, Button, PageHeader } from '@/components/ui'

export function AlertesPage() {
  const navigate = useNavigate()
  const { setSelectedCrecheId } = useAppStore()
  const alerts = useAlerts()

  const handleFix = (crecheId: string) => {
    setSelectedCrecheId(crecheId)
    navigate('/audit')
  }

  return (
    <div>
      <PageHeader
        label="Alertes"
        title={`Points d'attention (${alerts.length})`}
      />

      {alerts.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <div style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 22, marginBottom: 8 }}>
            Aucune alerte active
          </div>
          <div style={{ color: '#9a8a7a' }}>
            Toutes les crèches dépassent le seuil de 50/100
          </div>
        </Card>
      ) : (
        <>
          <div style={{
            padding: '10px 16px', background: '#c0392b11', border: '1px solid #c0392b33',
            borderRadius: 8, marginBottom: 16, fontSize: 13, color: '#8b2020',
          }}>
            ⚠️ {alerts.length} point{alerts.length > 1 ? 's' : ''} d'attention détecté{alerts.length > 1 ? 's' : ''} — action requise
          </div>

          {alerts.map((a, i) => (
            <div key={i} style={{
              background: '#fff', borderRadius: 10, padding: '16px 20px',
              marginBottom: 10, borderLeft: '3px solid #c0392b',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex', alignItems: 'center', gap: 16,
            }}>
              <span style={{ fontSize: 28 }}>{a.module.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{a.creche.nom}</div>
                <div style={{ color: '#7a6a5a', fontSize: 13 }}>{a.module.label}</div>
                <div style={{ fontSize: 11, color: '#9a8a7a', marginTop: 2 }}>{a.creche.adresse}</div>
              </div>
              <ScoreBadge score={a.score} size="md" />
              <Button size="sm" onClick={() => handleFix(a.creche.id)}>
                → Corriger
              </Button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
