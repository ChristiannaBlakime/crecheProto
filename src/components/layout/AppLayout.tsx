import { type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { useAlerts } from '@/hooks/useScores'
import { ROLE_LABELS } from '@/services/auth'

interface NavItem {
  to: string
  icon: string
  label: string
  count?: number
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useAppStore()
  const alerts = useAlerts()
  const navigate = useNavigate()

  const navItems: NavItem[] = [
    { to: '/', icon: '◈', label: 'Tableau de bord' },
    { to: '/reseau', icon: '◉', label: 'Vue réseau' },
    { to: '/audit', icon: '☑', label: 'Évaluation' },
    { to: '/alertes', icon: '⚡', label: 'Alertes', count: alerts.length },
    { to: '/analyse', icon: '✦', label: 'Analyse IA' },
    { to: '/historique', icon: '◷', label: 'Historique' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f2ee' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: '#1a1410',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #2a2018' }}>
          <p style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: 17, color: '#f5f2ee', margin: 0, letterSpacing: 0.3,
          }}>
            Crèche'n'do
          </p>
          <p style={{ fontSize: 10, color: '#7a6a5a', letterSpacing: 2, textTransform: 'uppercase', margin: '3px 0 0' }}>
            Qualité & Conformité
          </p>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 20px',
                borderLeft: isActive ? '3px solid #c8a96e' : '3px solid transparent',
                background: isActive ? '#2d241c' : 'transparent',
                color: isActive ? '#f5f2ee' : '#9a8a7a',
                fontSize: 13, fontWeight: isActive ? 600 : 400,
                textDecoration: 'none',
                transition: 'all 0.12s',
              })}
            >
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span style={{
                  background: '#c0392b', color: '#fff',
                  borderRadius: 10, padding: '1px 6px',
                  fontSize: 10, fontWeight: 700,
                }}>
                  {item.count}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #2a2018' }}>
          {currentUser && (
            <>
              <div style={{ fontSize: 12, color: '#f5f2ee', fontWeight: 600 }}>
                {currentUser.prenom} {currentUser.nom}
              </div>
              <div style={{ fontSize: 10, color: '#7a6a5a', marginTop: 2 }}>
                {ROLE_LABELS[currentUser.role]}
              </div>
              <button
                onClick={handleLogout}
                style={{
                  marginTop: 10, fontSize: 11, color: '#7a6a5a',
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: 0, textDecoration: 'underline', fontFamily: 'inherit',
                }}
              >
                Se déconnecter
              </button>
            </>
          )}
          <div style={{ fontSize: 10, color: '#3a2a1a', marginTop: 8 }}>v0.1 — Prototype</div>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 220, flex: 1, padding: '32px 40px', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  )
}
