'use client'

import { useEffect, useState } from 'react'

export function Toast({ message, type = 'success', onDismiss }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onDismiss, 300)
    }, 3000)
    return () => clearTimeout(t)
  }, [onDismiss])

  const color = type === 'success' ? '#22C55E' : '#EF4444'
  const bg = type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'

  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: `1px solid ${color}`,
        backgroundColor: bg,
        color: color,
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        animation: visible ? 'toast-in 0.3s ease-out both' : 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
        minWidth: '220px',
        maxWidth: '360px',
        boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 15px ${bg}`,
      }}
    >
      {type === 'success' ? (
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      {message}
    </div>
  )
}

export function ToastContainer({ toasts, remove }) {
  if (!toasts.length) return null
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <style>{`
        @media (max-width: 640px) {
          div[style*="bottom: '24px'"] {
            bottom: 12px !important;
            right: 12px !important;
            left: 12px !important;
          }
          div[style*="bottom: '24px'"] > div {
            width: 100%;
          }
        }
      `}</style>
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onDismiss={() => remove(t.id)} />
      ))}
    </div>
  )
}

let toastCounter = 0

export function useToast() {
  const [toasts, setToasts] = useState([])

  const addToast = (message, type = 'success') => {
    const id = ++toastCounter
    setToasts((prev) => [...prev, { id, message, type }])
  }

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return { toasts, addToast, removeToast }
}
