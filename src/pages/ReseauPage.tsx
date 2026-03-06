import { useNavigate } from 'react-router-dom'
import { CRECHES, MODULES } from '@/data/referentiel'
import { useAllCrecheScores, useAlerts } from '@/hooks/useScores'
import { useAppStore } from '@/store/useAppStore'
import { getScoreColor } from '@/lib/scoring'
import { Card, GaugeCircle, ScoreBadge, PageHeader } from '@/components/ui'

export function ReseauPage() {
  const navigate = useNavigate()
  const { setSelectedCrecheId } = useAppStore()
  const scores = useAllCrecheScores()
  const alerts = useAlerts()

  const handleSelect = (crecheId: string) => {
    setSelectedCrecheId(crecheId)
    navigate('/')
  }

  return (
    <div>
      <PageHeader label="Réseau" title="Vue d'ensemble du réseau" />

      {/* Tableau comparatif */}
      <Card style={{ marginBottom: 20, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e8e4df' }}>
              <th style={{ textAlign: 'left', padding: '8px 12px', color: '#9a8a7a', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                Établissement
              </th>
              {MODULES.map(mod => (
                <th key={mod.id} style={{ textAlign: 'center', padding: '8px 8px', color: '#9a8a7a', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                  {mod.icon}
                </th>
              ))}
              <th style={{ textAlign: 'center', padding: '8px 8px', color: '#9a8a7a', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                Global
              </th>
            </tr>
          </thead>
          <tbody>
            {CRECHES.map(creche => {
              const cs = scores.find(s => s.crecheId === creche.id)
              return (
                <tr
                  key={creche.id}
                  onClick={() => handleSelect(creche.id)}
                  style={{ borderBottom: '1px solid #f0ece8', cursor: 'pointer' }}
                >
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ fontWeight: 600 }}>{creche.nom}</div>
                    <div style={{ fontSize: 11, color: '#9a8a7a' }}>{creche.responsable}</div>
                  </td>
                  {MODULES.map(mod => {
                    const score = cs?.moduleScores[mod.id]?.score ?? 0
                    return (
                      <td key={mod.id} style={{ textAlign: 'center', padding: '14px 8px' }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: getScoreColor(score) }}>{score}</div>
                        <div style={{ height: 3, background: '#e8e4df', borderRadius: 2, marginTop: 3, width: 40, margin: '3px auto 0' }}>
                          <div style={{ height: '100%', width: `${score}%`, background: getScoreColor(score), borderRadius: 2 }} />
                        </div>
                      </td>
                    )
                  })}
                  <td style={{ textAlign: 'center', padding: '14px 8px' }}>
                    <GaugeCircle score={cs?.globalScore ?? 0} size={44} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Classement */}
        <Card>
          <div style={{ fontWeight: 600, marginBottom: 16 }}>🏆 Classement réseau</div>
          {[...scores]
            .sort((a, b) => b.globalScore - a.globalScore)
            .map((cs, i) => {
              const creche = CRECHES.find(c => c.id === cs.crecheId)!
              return (
                <div key={cs.crecheId} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 20, width: 28 }}>{'🥇🥈🥉🏅🏅'[i]}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{creche.nom}</div>
                    <div style={{ height: 4, background: '#e8e4df', borderRadius: 2, marginTop: 4 }}>
                      <div style={{ height: '100%', width: `${cs.globalScore}%`, background: getScoreColor(cs.globalScore), borderRadius: 2 }} />
                    </div>
                  </div>
                  <ScoreBadge score={cs.globalScore} />
                </div>
              )
            })}
        </Card>

        {/* Alertes */}
        <Card>
          <div style={{ fontWeight: 600, marginBottom: 16 }}>⚡ Points d'attention réseau</div>
          {alerts.length === 0 ? (
            <div style={{ color: '#1db37a', fontSize: 13 }}>✓ Aucun point critique détecté</div>
          ) : (
            alerts.slice(0, 5).map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 20 }}>{a.module.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 12 }}>{a.creche.nom}</div>
                  <div style={{ fontSize: 11, color: '#7a6a5a' }}>{a.module.label}</div>
                </div>
                <ScoreBadge score={a.score} />
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  )
}
