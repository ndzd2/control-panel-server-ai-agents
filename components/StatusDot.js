'use client'

export default function StatusDot({ active, size = 8, pulse = true }) {
  const color = active ? '#22C55E' : '#DC143C'
  const glow = active ? 'rgba(34,197,94,0.6)' : 'rgba(220,20,60,0.6)'

  return (
    <span
      style={{
        display: 'inline-block',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: color,
        boxShadow: `0 0 ${size}px ${glow}`,
        animation: pulse ? 'dot-pulse 1.5s ease-in-out infinite' : 'none',
        flexShrink: 0,
      }}
    />
  )
}
