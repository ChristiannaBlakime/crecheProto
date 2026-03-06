import { type ReactNode, type ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'
import { getScoreColor, getScoreLabel } from '@/lib/scoring'

// ── ScoreBadge ────────────────────────────────────────────────────────────────

interface ScoreBadgeProps {
  score: number
  size?: 'sm' | 'md'
}

export function ScoreBadge({ score, size = 'sm' }: ScoreBadgeProps) {
  const color = getScoreColor(score)
  const label = getScoreLabel(score)
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: size === 'sm' ? '2px 8px' : '4px 12px',
        borderRadius: 20,
        fontSize: size === 'sm' ? 11 : 13,
        fontWeight: 700,
        background: color + '22',
        color,
        letterSpacing: 0.3,
      }}
    >
      {label}
    </span>
  )
}

// ── GaugeCircle ───────────────────────────────────────────────────────────────

interface GaugeProps {
  score: number
  size?: number
  dark?: boolean
}

export function GaugeCircle({ score, size = 80, dark = false }: GaugeProps) {
  const r = size * 0.38
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = getScoreColor(score)
  const trackColor = dark ? '#2a2018' : '#e8e4df'

  return (
    <svg width={size} height={size} style={{ display: 'block', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={size * 0.08} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={size * 0.08}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray 0.7s ease' }}
      />
      <text
        x={size / 2} y={size / 2 + 2}
        textAnchor="middle" dominantBaseline="middle"
        style={{ fontSize: size * 0.22, fontWeight: 700, fontFamily: 'serif', fill: color }}
      >
        {score}
      </text>
    </svg>
  )
}

// ── ProgressBar ───────────────────────────────────────────────────────────────

interface ProgressBarProps {
  score: number
  label?: string
  showValue?: boolean
}

export function ProgressBar({ score, label, showValue = true }: ProgressBarProps) {
  const color = getScoreColor(score)
  return (
    <div style={{ marginBottom: 8 }}>
      {(label || showValue) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
          {label && <span style={{ fontSize: 12, color: '#555', fontFamily: 'monospace' }}>{label}</span>}
          {showValue && (
            <span style={{ fontSize: 12, fontWeight: 700, color, marginLeft: 'auto' }}>{score}</span>
          )}
        </div>
      )}
      <div style={{ height: 6, background: '#e8e4df', borderRadius: 3, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%', width: `${score}%`,
            background: color, borderRadius: 3,
            transition: 'width 0.6s ease',
          }}
        />
      </div>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  accent?: string
  dark?: boolean
  style?: React.CSSProperties
}

export function Card({ children, onClick, accent, dark, style }: CardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: dark ? '#1a1410' : '#fff',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        borderTop: accent ? `3px solid ${accent}` : undefined,
        cursor: onClick ? 'pointer' : undefined,
        transition: onClick ? 'box-shadow 0.15s' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  icon?: ReactNode
}

const VARIANTS = {
  primary: { background: '#c8a96e', color: '#1a1410', border: 'none' },
  secondary: { background: '#f0ece8', color: '#2a2420', border: 'none' },
  danger: { background: '#c0392b', color: '#fff', border: 'none' },
  ghost: { background: 'transparent', color: '#2a2420', border: '1px solid #d8d0c8' },
}

export function Button({ variant = 'primary', size = 'md', icon, children, style, ...props }: ButtonProps) {
  const v = VARIANTS[variant]
  return (
    <button
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: size === 'sm' ? '6px 12px' : '10px 18px',
        borderRadius: 8, fontWeight: 600,
        fontSize: size === 'sm' ? 12 : 13,
        cursor: 'pointer',
        opacity: props.disabled ? 0.5 : 1,
        transition: 'opacity 0.15s',
        fontFamily: 'inherit',
        ...v, ...style,
      }}
      {...props}
    >
      {icon && <span style={{ fontSize: size === 'sm' ? 14 : 16 }}>{icon}</span>}
      {children}
    </button>
  )
}

// ── NoteSelector ──────────────────────────────────────────────────────────────

import { NOTE_LABELS, NOTE_COLORS, type NoteValue } from '@/types'

interface NoteSelectorProps {
  value: NoteValue | undefined
  onChange: (note: NoteValue) => void
}

export function NoteSelector({ value, onChange }: NoteSelectorProps) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {([0, 1, 2, 3] as NoteValue[]).map(n => {
        const active = value === n
        const color = NOTE_COLORS[n]
        return (
          <button
            key={n}
            onClick={() => onChange(n)}
            title={NOTE_LABELS[n]}
            style={{
              width: 36, height: 36, borderRadius: 6,
              border: active ? `2px solid ${color}` : '2px solid #e8e4df',
              background: active ? color + '22' : '#faf9f7',
              color: active ? color : '#bbb',
              cursor: 'pointer', fontSize: 13, fontWeight: 700,
              transition: 'all 0.12s',
              fontFamily: 'inherit',
            }}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}

// ── SectionTitle ──────────────────────────────────────────────────────────────

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 style={{
      fontFamily: "'DM Serif Display', Georgia, serif",
      fontSize: 26, fontWeight: 400,
      color: '#1a1410', margin: 0,
    }}>
      {children}
    </h2>
  )
}

export function PageHeader({ label, title, actions }: { label: string; title: string; actions?: ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
      <div>
        <p style={{ margin: '0 0 4px', color: '#7a6a5a', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' }}>
          {label}
        </p>
        <SectionTitle>{title}</SectionTitle>
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{actions}</div>}
    </div>
  )
}
