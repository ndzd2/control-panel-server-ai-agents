'use client'

import { useEffect, useState, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import { ToastContainer, useToast } from '@/components/Toast'

const AGENT_OPTIONS = [
  { value: 'main', label: 'main' },
  { value: 'menago', label: 'menago' },
  { value: 'trader', label: 'trader' },
  { value: 'analityk', label: 'analityk' },
  { value: 'pogoda', label: 'pogoda' },
  { value: 'researcher', label: 'researcher' },
]

function Tab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 20px',
        backgroundColor: active ? 'rgba(220,20,60,0.1)' : 'transparent',
        border: 'none',
        borderBottom: active ? '2px solid #DC143C' : '2px solid transparent',
        color: active ? '#DC143C' : '#888',
        fontSize: '13px',
        fontWeight: active ? '600' : '400',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        letterSpacing: '0.03em',
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.color = '#F5F5F5'
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.color = '#888'
        }
      }}
    >
      {label}
    </button>
  )
}

// Simple markdown-like renderer for SETUP.md
function MarkdownRenderer({ content }) {
  if (!content) return null

  const lines = content.split('\n')
  const elements = []
  let i = 0
  let codeBlock = []
  let inCode = false
  let codeLang = ''

  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('```')) {
      if (inCode) {
        elements.push(
          <pre
            key={`code-${i}`}
            style={{
              backgroundColor: '#0a0a0a',
              border: '1px solid #DC143C',
              borderLeft: '3px solid #DC143C',
              borderRadius: '6px',
              padding: '14px 16px',
              overflowX: 'auto',
              margin: '12px 0',
              fontSize: '12px',
              color: '#ccc',
              fontFamily: 'Courier New, monospace',
              lineHeight: '1.6',
            }}
          >
            <code>{codeBlock.join('\n')}</code>
          </pre>
        )
        codeBlock = []
        inCode = false
        codeLang = ''
      } else {
        inCode = true
        codeLang = line.slice(3).trim()
      }
      i++
      continue
    }

    if (inCode) {
      codeBlock.push(line)
      i++
      continue
    }

    if (line.startsWith('#### ')) {
      elements.push(
        <h4 key={i} style={{ fontSize: '13px', color: '#DC143C', margin: '16px 0 8px', fontWeight: '600' }}>
          {line.slice(5)}
        </h4>
      )
    } else if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} style={{ fontSize: '15px', color: '#DC143C', margin: '20px 0 10px', fontWeight: '700', borderBottom: '1px solid #2d0a0a', paddingBottom: '6px' }}>
          {line.slice(4)}
        </h3>
      )
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} style={{ fontSize: '18px', color: '#F5F5F5', margin: '24px 0 12px', fontWeight: '700', borderBottom: '1px solid #6b0f0f', paddingBottom: '8px' }}>
          {line.slice(3)}
        </h2>
      )
    } else if (line.startsWith('# ')) {
      elements.push(
        <h1 key={i} style={{ fontSize: '22px', color: '#DC143C', margin: '0 0 16px', fontWeight: '800' }}>
          {line.slice(2)}
        </h1>
      )
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <div key={i} style={{ display: 'flex', gap: '8px', margin: '4px 0', fontSize: '13px', color: '#ccc' }}>
          <span style={{ color: '#DC143C', flexShrink: 0, marginTop: '2px' }}>▸</span>
          <span>{formatInline(line.slice(2))}</span>
        </div>
      )
    } else if (line.match(/^\d+\. /)) {
      const [num, ...rest] = line.split('. ')
      elements.push(
        <div key={i} style={{ display: 'flex', gap: '8px', margin: '4px 0', fontSize: '13px', color: '#ccc' }}>
          <span style={{ color: '#DC143C', flexShrink: 0, fontWeight: '600', minWidth: '20px' }}>{num}.</span>
          <span>{formatInline(rest.join('. '))}</span>
        </div>
      )
    } else if (line.trim() === '') {
      elements.push(<div key={i} style={{ height: '8px' }} />)
    } else {
      elements.push(
        <p key={i} style={{ fontSize: '13px', color: '#ccc', margin: '6px 0', lineHeight: '1.6' }}>
          {formatInline(line)}
        </p>
      )
    }
    i++
  }

  return <div>{elements}</div>
}

function formatInline(text) {
  // Bold and code (simple string split approach)
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          style={{
            backgroundColor: '#1a0505',
            border: '1px solid #2d0a0a',
            borderRadius: '3px',
            padding: '1px 5px',
            fontSize: '11px',
            fontFamily: 'monospace',
            color: '#DC143C',
          }}
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: '#F5F5F5', fontWeight: '600' }}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

function ConfigTab({ addToast }) {
  const [config, setConfig] = useState('')
  const [saving, setSaving] = useState(false)
  const [restartNeeded, setRestartNeeded] = useState(false)
  const [restarting, setRestarting] = useState(false)

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((data) => setConfig(JSON.stringify(data, null, 2)))
      .catch(() => setConfig('{}'))
  }, [])

  const handleSave = async () => {
    try {
      JSON.parse(config) // Validate JSON
    } catch {
      addToast('Nieprawidłowy JSON', 'error')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: config,
      })
      if (res.ok) {
        addToast('Konfiguracja zapisana', 'success')
        setRestartNeeded(true)
      } else {
        addToast('Błąd zapisu', 'error')
      }
    } catch {
      addToast('Błąd połączenia', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleRestart = async () => {
    setRestarting(true)
    try {
      // Find main-bot container and restart it
      const res = await fetch('/api/docker')
      const containers = await res.json()
      const mainBot = Array.isArray(containers)
        ? containers.find((c) => c.name === 'main-bot' || c.name.includes('main-bot'))
        : null
      if (mainBot) {
        await fetch(`/api/docker/${mainBot.id}/restart`, { method: 'POST' })
        addToast('main-bot zrestartowany', 'success')
        setRestartNeeded(false)
      } else {
        addToast('Kontener main-bot nie znaleziony', 'error')
      }
    } catch {
      addToast('Błąd restartu', 'error')
    } finally {
      setRestarting(false)
    }
  }

  return (
    <div>
      {/* Warning about API keys */}
      <div
        style={{
          padding: '10px 14px',
          borderRadius: '6px',
          backgroundColor: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.25)',
          color: '#F59E0B',
          fontSize: '12px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
        }}
      >
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0, marginTop: '1px' }}>
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        <span>Klucze API są zamaskowane jako "***" — edytuj je przez plik .env i regeneruj konfigurację. Wartości *** zostaną zachowane przy zapisie.</span>
      </div>

      <textarea
        value={config}
        onChange={(e) => setConfig(e.target.value)}
        className="input-crimson"
        style={{
          width: '100%',
          height: '500px',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '12px',
          fontFamily: 'Courier New, monospace',
          lineHeight: '1.6',
          resize: 'vertical',
          marginBottom: '16px',
        }}
        spellCheck={false}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-crimson"
          style={{
            padding: '10px 24px',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? 'Zapisuję...' : 'Zapisz konfigurację'}
        </button>

        {restartNeeded && (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '6px',
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#EF4444',
                fontSize: '12px',
              }}
            >
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              Restart wymagany
            </div>
            <button
              onClick={handleRestart}
              disabled={restarting}
              style={{
                padding: '9px 18px',
                backgroundColor: 'transparent',
                border: '1px solid #EF4444',
                borderRadius: '6px',
                color: '#EF4444',
                fontSize: '12px',
                cursor: restarting ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)' }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
            >
              {restarting ? 'Restartuję...' : 'Restart main-bot'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function SoulTab({ addToast }) {
  const [selectedAgent, setSelectedAgent] = useState('main')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const fetchSoul = useCallback(async (agentId) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/config/soul/${agentId}`)
      const data = await res.json()
      setContent(data.content || '')
    } catch {
      setContent('')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSoul(selectedAgent)
  }, [selectedAgent, fetchSoul])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/config/soul/${selectedAgent}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (res.ok) {
        addToast(`SOUL.md dla ${selectedAgent} zapisany`, 'success')
      } else {
        addToast('Błąd zapisu', 'error')
      }
    } catch {
      addToast('Błąd połączenia', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <label style={{ fontSize: '12px', color: '#888' }}>Agent:</label>
        <select
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          className="input-crimson"
          style={{ padding: '8px 12px', borderRadius: '6px', fontSize: '13px', minWidth: '160px' }}
        >
          {AGENT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#555', fontSize: '13px' }}>Ładowanie...</div>
      ) : (
        <>
          <div style={{ marginBottom: '8px', fontSize: '11px', color: '#555' }}>
            /bots/main-bot/workspace-{selectedAgent}/SOUL.md
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="input-crimson"
            placeholder={`# SOUL.md — ${selectedAgent}\n\nTutaj wpisz zasady i charakter agenta...`}
            style={{
              width: '100%',
              height: '480px',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: 'Courier New, monospace',
              lineHeight: '1.6',
              resize: 'vertical',
              marginBottom: '16px',
            }}
            spellCheck={false}
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-crimson"
            style={{
              padding: '10px 24px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Zapisuję...' : 'Zapisz SOUL.md'}
          </button>
        </>
      )}
    </div>
  )
}

function SetupTab() {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/config/setup')
      .then(async (r) => {
        if (r.ok) {
          const data = await r.json()
          setContent(data.content || '# SETUP.md\n\nPlik jest pusty.')
        } else {
          setContent('# SETUP.md\n\nPlik SETUP.md nie jest dostępny.\n\nSprawdź czy plik /bots/SETUP.md istnieje.')
        }
      })
      .catch(() => setContent('# SETUP.md\n\nBłąd odczytu pliku.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div
        style={{
          marginBottom: '16px',
          padding: '10px 14px',
          borderRadius: '6px',
          backgroundColor: 'rgba(34,197,94,0.05)',
          border: '1px solid rgba(34,197,94,0.15)',
          color: '#555',
          fontSize: '12px',
        }}
      >
        Plik: /bots/SETUP.md — dokumentacja konfiguracji systemu (tylko odczyt)
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#555', fontSize: '13px' }}>Ładowanie...</div>
      ) : (
        <div
          style={{
            backgroundColor: '#0d0d0d',
            border: '1px solid #2d0a0a',
            borderRadius: '8px',
            padding: '24px 28px',
            maxHeight: '600px',
            overflowY: 'auto',
          }}
        >
          <MarkdownRenderer content={content} />
        </div>
      )}
    </div>
  )
}

export default function ConfigPage() {
  const [activeTab, setActiveTab] = useState('config')
  const { toasts, addToast, removeToast } = useToast()

  const tabs = [
    { id: 'config', label: 'OpenClaw Config' },
    { id: 'soul', label: 'SOUL Files' },
    { id: 'setup', label: 'Setup Guide' },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
      <Sidebar />
      <main style={{
        marginLeft: '240px',
        flex: 1,
        padding: '28px',
        minHeight: '100vh'
      }}>
        <style>{`
          @media (max-width: 768px) {
            main {
              margin-left: 0 !important;
              padding-top: 84px !important;
              padding-left: 16px !important;
              padding-right: 16px !important;
              padding-bottom: 16px !important;
            }
          }
        `}</style>
        <div className="page-enter">
          {/* Header */}
          <div style={{ marginBottom: '28px' }}>
            <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#F5F5F5', margin: '0 0 4px 0' }}>
              Konfiguracja
            </h1>
            <p style={{ fontSize: '13px', color: '#555', margin: 0 }}>
              Zarządzaj konfiguracją systemu, SOUL.md agentów i dokumentacją
            </p>
          </div>

          {/* Tabs */}
          <div
            style={{
              backgroundColor: '#111111',
              border: '1px solid #2d0a0a',
              borderRadius: '10px',
              overflow: 'hidden',
              animation: 'slide-in 0.4s ease-out both',
            }}
          >
            {/* Tab bar */}
            <div
              style={{
                display: 'flex',
                borderBottom: '1px solid #2d0a0a',
                backgroundColor: '#0d0d0d',
              }}
            >
              {tabs.map((tab) => (
                <Tab
                  key={tab.id}
                  label={tab.label}
                  active={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                />
              ))}
            </div>

            {/* Tab content */}
            <div style={{ padding: '24px' }}>
              {activeTab === 'config' && <ConfigTab addToast={addToast} />}
              {activeTab === 'soul' && <SoulTab addToast={addToast} />}
              {activeTab === 'setup' && <SetupTab />}
            </div>
          </div>
        </div>
      </main>

      <ToastContainer toasts={toasts} remove={removeToast} />
    </div>
  )
}
