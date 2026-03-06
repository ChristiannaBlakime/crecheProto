import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAppStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const ok = login(email, password)
    if (ok) {
      navigate('/')
    } else {
      setError('Email ou mot de passe incorrect')
    }
  }

  const inputStyle = {
    width: '100%', padding: '12px 14px',
    borderRadius: 8, border: '1px solid #d8d0c8',
    fontSize: 14, fontFamily: 'inherit',
    color: '#2a2420', background: '#faf9f7',
    boxSizing: 'border-box' as const,
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f5f2ee',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ width: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: '#1a1410',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 28,
          }}>
            🌱
          </div>
          <h1 style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: 26, fontWeight: 400, color: '#1a1410', margin: '0 0 4px',
          }}>
            Crèche'n'do
          </h1>
          <p style={{ color: '#9a8a7a', fontSize: 13, margin: 0, letterSpacing: 1, textTransform: 'uppercase' }}>
            Qualité & Conformité
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: '#fff', borderRadius: 16, padding: 32,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        }}>
          <h2 style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontWeight: 400, fontSize: 20, margin: '0 0 24px', color: '#1a1410' }}>
            Connexion
          </h2>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#555', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={inputStyle}
              placeholder="votre@email.fr"
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#555', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={inputStyle}
              placeholder="••••••••"
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          {error && (
            <div style={{ fontSize: 13, color: '#c0392b', marginBottom: 16, padding: '8px 12px', background: '#c0392b11', borderRadius: 6 }}>
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            style={{
              width: '100%', padding: '12px', borderRadius: 8, border: 'none',
              background: '#1a1410', color: '#f5f2ee',
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Se connecter
          </button>
        </div>

        {/* Comptes démo */}
        <div style={{ marginTop: 20, padding: 16, background: '#fff8f0', borderRadius: 10, border: '1px solid #e8d8c8' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#9a8a7a', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
            Comptes de démonstration
          </div>
          {[
            { label: 'Admin réseau', email: 'admin@crechendo.fr', password: 'admin2024' },
            { label: 'Coordinatrice', email: 'coordinatrice@crechendo.fr', password: 'coord2024' },
            { label: 'Responsable (Les Petits Pas)', email: 'marie.dupont@crechendo.fr', password: 'resp2024' },
          ].map(u => (
            <div
              key={u.email}
              onClick={() => { setEmail(u.email); setPassword(u.password) }}
              style={{ fontSize: 12, color: '#5a4a3a', cursor: 'pointer', padding: '3px 0', display: 'flex', gap: 8 }}
            >
              <span style={{ fontWeight: 600, minWidth: 180 }}>{u.label}</span>
              <span style={{ color: '#9a8a7a', fontFamily: 'monospace' }}>{u.email}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
