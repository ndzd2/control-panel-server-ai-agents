'use client'

import { useEffect, useState, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import Modal from '@/components/Modal'
import { formatRelativeTime } from '@/lib/utils'

function StatusDot({ active }) {
  return (
    <span
      style={{
        width: '9px',
        height: '9px',
        borderRadius: '50%',
        backgroundColor: active ? '#22C55E' : '#DC143C',
        display: 'inline-block',
        animation: 'dot-pulse 1.5s ease-in-out infinite',
        boxShadow: active ? '0 0 6px rgba(34,197,94,0.6)' : '0 0 4px rgba(220,20,60,0.4)',
        flexShrink: 0,
      }}
    />
  )
}

function MessageBubble({ role, content }) {
  const isUser = role === 'user'
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '10px',
      }}
    >
      <div
        style={{
          maxWidth: '80%',
          padding: '10px 14px',
          borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
          backgroundColor: isUser ? 'rgba(220,20,60,0.15)' : '#1a1a1a',
          border: isUser ? '1px solid rgba(220,20,60,0.3)' : '1px solid #2d0a0a',
          color: '#F5F5F5',
          fontSize: '13px',
          lineHeight: '1.5',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        <div style={{ fontSize: '10px', color: isUser ? '#DC143C' : '#555', marginBottom: '4px', letterSpacing: '0.05em' }}>
          {isUser ? 'USER' : 'ASSISTANT'}
        </div>
        {typeof content === 'string'
          ? content
          : Array.isArray(content)
            ? content.map((c, i) => (c.type === 'text' ? <span key={i}>{c.text}</span> : null))
            : JSON.stringify(content)}
      </div>
    </div>
  )
}

function AgentCard({ agent, onViewSession }) {
  const [hovered, setHovered] = useState(false)
  const isActive = agent.lastActivity &&
    Date.now() - new Date(agent.lastActivity).getTime() < 3600000

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: '#111111',
        border: `1px solid ${hovered ? '#6b0f0f' : '#2d0a0a'}`,
        borderRadius: '10px',
        padding: '20px',
        transition: 'all 0.2s ease',
        boxShadow: hovered ? '0 0 20px rgba(220,20,60,0.1)' : 'none',
        cursor: 'default',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <StatusDot active={isActive} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#DC143C' }}>
              {agent.name || agent.id}
            </h3>
          </div>
          {agent.role && (
            <div style={{ fontSize: '11px', color: '#555', letterSpacing: '0.05em' }}>
              {agent.role}
            </div>
          )}
        </div>
        <span
          style={{
            fontSize: '10px',
            padding: '3px 8px',
            borderRadius: '4px',
            backgroundColor: isActive ? 'rgba(34,197,94,0.1)' : 'rgba(220,20,60,0.1)',
            color: isActive ? '#22C55E' : '#DC143C',
            border: `1px solid ${isActive ? 'rgba(34,197,94,0.3)' : 'rgba(220,20,60,0.3)'}`,
            letterSpacing: '0.05em',
          }}
        >
          {isActive ? 'AKTYWNY' : 'IDLE'}
        </span>
      </div>

      {/* Model badge */}
      {agent.model && (
        <div
          style={{
            display: 'inline-block',
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '4px',
            backgroundColor: '#0a0a0a',
            border: '1px solid #2d0a0a',
            color: '#888',
            marginBottom: '12px',
            fontFamily: 'monospace',
          }}
        >
          {agent.model}
        </div>
      )}

      {/* Description */}
      {agent.description && (
        <p style={{ fontSize: '12px', color: '#666', margin: '0 0 12px 0', lineHeight: '1.5' }}>
          {agent.description}
        </p>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
        <div style={{ backgroundColor: '#0d0d0d', borderRadius: '6px', padding: '10px', border: '1px solid #1a0505' }}>
          <div style={{ fontSize: '10px', color: '#555', marginBottom: '2px' }}>Ostatnia aktywność</div>
          <div style={{ fontSize: '12px', color: '#F5F5F5' }} suppressHydrationWarning>
            {agent.lastActivity ? formatRelativeTime(agent.lastActivity) : 'nigdy'}
          </div>
        </div>
        <div style={{ backgroundColor: '#0d0d0d', borderRadius: '6px', padding: '10px', border: '1px solid #1a0505' }}>
          <div style={{ fontSize: '10px', color: '#555', marginBottom: '2px' }}>Sesje</div>
          <div style={{ fontSize: '12px', color: '#F5F5F5' }}>{agent.sessionCount || 0}</div>
        </div>
      </div>

      {/* View session button */}
      <button
        onClick={() => onViewSession(agent)}
        style={{
          width: '100%',
          padding: '9px',
          backgroundColor: 'transparent',
          border: '1px solid #2d0a0a',
          borderRadius: '6px',
          color: '#888',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#DC143C'
          e.currentTarget.style.color = '#DC143C'
          e.currentTarget.style.backgroundColor = 'rgba(220,20,60,0.05)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#2d0a0a'
          e.currentTarget.style.color = '#888'
          e.currentTarget.style.backgroundColor = 'transparent'
        }}
      >
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Podgląd sesji
      </button>
    </div>
  )
}

function SessionModal({ agent, onClose }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/agents/${agent.id}`)
        const data = await res.json()
        setMessages(data.messages || [])
      } catch {
        setMessages([])
      } finally {
        setLoading(false)
      }
    }
    fetchMessages()
  }, [agent.id])

  return (
    <Modal title={`Sesja: ${agent.name || agent.id}`} onClose={onClose} wide>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#555' }}>Ładowanie...</div>
      ) : messages.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#555' }}>
          Brak wiadomości w sesji
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px', color: '#555' }}>
            Ostatnie {messages.length} wiadomości
          </div>
          <div
            style={{
              maxHeight: '50vh',
              overflowY: 'auto',
              padding: '4px',
            }}
          >
            {messages.map((msg, i) => (
              <MessageBubble key={i} role={msg.role} content={msg.content} />
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}

export default function AgentsPage() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedAgent, setSelectedAgent] = useState(null)

  const fetchAgents = useCallback(async () => {
    try {
      const res = await fetch('/api/agents')
      const data = await res.json()
      setAgents(Array.isArray(data) ? data : [])
    } catch {
      setAgents([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAgents()
    const interval = setInterval(fetchAgents, 30000)
    return () => clearInterval(interval)
  }, [fetchAgents])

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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#F5F5F5', margin: '0 0 4px 0' }}>
                Agenci
              </h1>
              <p style={{ fontSize: '13px', color: '#555', margin: 0 }}>
                {agents.length} agentów w systemie
              </p>
            </div>
            <button
              onClick={fetchAgents}
              style={{
                padding: '8px 16px',
                backgroundColor: 'transparent',
                border: '1px solid #2d0a0a',
                borderRadius: '6px',
                color: '#888',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#DC143C'
                e.currentTarget.style.color = '#DC143C'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#2d0a0a'
                e.currentTarget.style.color = '#888'
              }}
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Odśwież
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: '#555' }}>
              <div style={{ fontSize: '13px' }}>Ładowanie agentów...</div>
            </div>
          ) : agents.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '80px',
                backgroundColor: '#111111',
                border: '1px solid #2d0a0a',
                borderRadius: '10px',
                color: '#555',
              }}
            >
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} style={{ marginBottom: '12px', opacity: 0.3 }}>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <div style={{ fontSize: '14px' }}>Brak agentów w systemie</div>
              <div style={{ fontSize: '12px', marginTop: '6px' }}>Sprawdź konfigurację w /bots/main-bot/config</div>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '16px',
              }}
            >
              {agents.map((agent, i) => (
                <div key={agent.id} style={{ animation: `slide-in 0.4s ease-out ${i * 60}ms both` }}>
                  <AgentCard agent={agent} onViewSession={setSelectedAgent} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedAgent && (
        <SessionModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} />
      )}

      <style>{`
        @keyframes dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  )
}
