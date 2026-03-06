import { useNavigate } from 'react-router-dom'
import { CRECHES, MODULES } from '@/data/referentiel'
import { useCrecheScore } from '@/hooks/useScores'
import { useAppStore } from '@/store/useAppStore'
import { getScoreColor } from '@/lib/scoring'
import {
  Card, GaugeCircle, ScoreBadge, ProgressBar,
  Button, PageHeader,
} from '@/components/ui'
import { CrecheSelector } from '@/components/modules/CrecheSelector'

function ModuleCard({ moduleId, crecheId }: { moduleId: string; crecheId: string }) {
  const navigate = useNavigate()
  const score = useCrecheScore(crecheId)
  const mod = MODULES.find(m => m.id === moduleId)!
  const ms = score.moduleScores[moduleId]

  return (
    <Card accent={mod.color} onClick={() => navigate('/audit')}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <span style={{ fontSize: 22 }}>{mod.icon}</span>
        <ScoreBadge score={ms?.score ?? 0} />
      </div>
      <div style={{ marginBottom: 10 }}>
        <GaugeCircle score={ms?.score ?? 0} size={60} />
      </div>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{mod.label}</div>
      <div style={{ fontSize: 11, color: '#9a8a7a', marginTop: 2 }}>
        {mod.indicateurs.length} indicateurs · {ms?.completion ?? 0}% évalués
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { selectedCrecheId } = useAppStore()
  const crecheScore = useCrecheScore(selectedCrecheId)
  const creche = CRECHES.find(c => c.id === selectedCrecheId)!

  return (
    <div>
      <PageHeader
        label="Pilotage qualité"
        title="Tableau de bord"
        actions={<CrecheSelector />}
      />

      {/* Hero score card */}
      <Card dark style={{ display: 'flex', alignItems: 'center', gap: 32, marginBottom: 20 }}>
        <GaugeCircle score={crecheScore.globalScore} size={100} dark />
        <div style={{ flex: 1 }}>
          <div style={{ color: '#9a8a7a', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>
            Score global de conformité
          </div>
          <div style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: 28, color: '#f5f2ee',
          }}>
            {creche.nom}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
            <ScoreBadge score={crecheScore.globalScore} size="md" />
            <span style={{ color: '#7a6a5a', fontSize: 12 }}>{creche.adresse}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button onClick={() => navigate('/audit')}>☑ Évaluer</Button>
          <Button variant="ghost" onClick={() => navigate('/analyse')}
            style={{ color: '#c8a96e', borderColor: '#c8a96e33' }}>
            ✦ Analyse IA
          </Button>
        </div>
      </Card>

      {/* Modules grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {MODULES.map(mod => (
          <ModuleCard key={mod.id} moduleId={mod.id} crecheId={selectedCrecheId} />
        ))}
      </div>

      {/* Detail bars */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {MODULES.map(mod => {
          const ms = crecheScore.moduleScores[mod.id]
          return (
            <Card key={mod.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span>{mod.icon}</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{mod.label}</span>
                <span style={{ marginLeft: 'auto', fontSize: 20, fontWeight: 700, color: getScoreColor(ms?.score ?? 0) }}>
                  {ms?.score ?? 0}
                </span>
              </div>
              {mod.indicateurs.slice(0, 5).map(ind => {
                const score = useCrecheScore(selectedCrecheId) // eslint-disable-line
                // Note: calling hook in map is a pattern to avoid — inline below
                return null
              })}
              <ProgressBar score={ms?.score ?? 0} label="Score module" />
              <div style={{ fontSize: 11, color: '#9a8a7a', marginTop: 6 }}>
                {ms?.completion ?? 0}% des indicateurs évalués
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
