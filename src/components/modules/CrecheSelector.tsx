import { CRECHES } from '@/data/referentiel'
import { useAppStore } from '@/store/useAppStore'
import { canAccessCreche } from '@/services/auth'

export function CrecheSelector() {
  const { selectedCrecheId, setSelectedCrecheId, currentUser } = useAppStore()

  const accessible = CRECHES.filter(c =>
    currentUser ? canAccessCreche(currentUser, c.id) : true,
  )

  return (
    <select
      value={selectedCrecheId}
      onChange={e => setSelectedCrecheId(e.target.value)}
      style={{
        padding: '8px 14px', borderRadius: 8,
        border: '1px solid #d8d0c8',
        background: '#fff', fontSize: 13,
        color: '#2a2420', cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      {accessible.map(c => (
        <option key={c.id} value={c.id}>{c.nom}</option>
      ))}
    </select>
  )
}
