'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import { ToastContainer, useToast } from '@/components/Toast'

function MetricBar({ label, value, max, unit }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : Math.min(100, value || 0)
  const barColor = pct > 85 ? '#EF4444' : pct > 60 ? '#F59E0B' : '#DC143C'

  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', alignItems: 'baseline' }}>
        <span style={{ fontSize: '12px', color: '#888' }}>{label}</span>
        <span style={{ fontSize: '13px', color: '#F5F5F5', fontWeight: '600' }}>
          {unit ? `${value} / ${max} ${unit}` : `${pct}%`}
        </span>
      </div>
      <div
        style={{
          height: '7px',
          backgroundColor: '#1a0505',
          borderRadius: '4px',
          overflow: 'hidden',
          border: '1px solid #2d0a0a',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            backgroundColor: barColor,
            borderRadius: '4px',
            boxShadow: `0 0 8px ${barColor}80`,
            transition: 'width 0.6s ease-out',
          }}
        />
      </div>
    </div>
  )
}

function ContainerRow({ container, onRestart }) {
  const [confirming, setConfirming] = useState(false)
  const [restarting, setRestarting] = useState(false)

  const handleRestart = async () => {
    if (!confirming) {
      setConfirming(true)
      setTimeout(() => setConfirming(false), 3000)
      return
    }
    setRestarting(true)
    await onRestart(container.id)
    setRestarting(false)
    setConfirming(false)
  }

  const statusColor = container.status === 'running' ? '#22C55E' : container.status === 'restarting' ? '#F59E0B' : '#EF4444'
  const statusBg = container.status === 'running' ? 'rgba(34,197,94,0.1)' : container.status === 'restarting' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)'

  return (
    <tr>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: statusColor,
              flexShrink: 0,
              boxShadow: `0 0 5px ${statusColor}80`,
              animation: container.status === 'running' ? 'dot-pulse 2s ease-in-out infinite' : 'none',
            }}
          />
          <span style={{ fontSize: '13px', color: '#F5F5F5', fontWeight: '500' }}>{container.name}</span>
        </div>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span
          style={{
            fontSize: '11px',
            padding: '3px 8px',
            borderRadius: '4px',
            backgroundColor: statusBg,
            color: statusColor,
            border: `1px solid ${statusColor}40`,
          }}
        >
          {container.status}
        </span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span style={{ fontSize: '11px', color: '#555', fontFamily: 'monospace' }}>
          {container.image?.split(':')[0]?.split('/').pop() || container.image}
        </span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span style={{ fontSize: '12px', color: '#888' }}>{container.uptime}</span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span style={{ fontSize: '12px', color: parseFloat(container.cpuPercent) > 50 ? '#F59E0B' : '#888' }}>
          {container.cpuPercent}%
        </span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span style={{ fontSize: '12px', color: '#888' }}>
          {container.memory?.used}MB / {container.memory?.limit}MB
        </span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <span style={{ fontSize: '12px', color: container.restartCount > 5 ? '#EF4444' : '#888' }}>
          {container.restartCount}
        </span>
      </td>
      <td style={{ padding: '12px 16px', borderBottom: '1px solid #1a0505' }}>
        <button
          onClick={handleRestart}
          disabled={restarting}
          style={{
            padding: '5px 12px',
            backgroundColor: confirming ? 'rgba(220,20,60,0.2)' : 'transparent',
            border: `1px solid ${confirming ? '#DC143C' : '#6b0f0f'}`,
            borderRadius: '5px',
            color: confirming ? '#DC143C' : '#888',
            fontSize: '11px',
            cursor: restarting ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => {
            if (!confirming) {
              e.currentTarget.style.borderColor = '#DC143C'
              e.currentTarget.style.color = '#DC143C'
            }
          }}
          onMouseLeave={(e) => {
            if (!confirming) {
              e.currentTarget.style.borderColor = '#6b0f0f'
              e.currentTarget.style.color = '#888'
            }
          }}
        >
          {restarting ? 'Restartuję...' : confirming ? 'Potwierdź' : 'Restart'}
        </button>
      </td>
    </tr>
  )
}

function LogLine({ line, index }) {
  // Try to extract timestamp (Docker format: 2024-01-01T12:00:00.000000000Z)
  const tsMatch = line.match(/^(\d{4}-\d{2}-\d{2}T[\d:.]+Z)\s+(.*)$/)
  let ts = ''
  let msg = line
  if (tsMatch) {
    const d = new Date(tsMatch[1])
    ts = d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    msg = tsMatch[2]
  }

  return (
    <div
      style={{
        animation: 'fade-in-up 0.2s ease-out both',
        lineHeight: '1.5',
        marginBottom: '1px',
      }}
    >
      {ts && (
        <span style={{ color: '#DC143C', marginRight: '8px', userSelect: 'none', opacity: 0.7 }}>
          [{ts}]
        </span>
      )}
      <span>{msg}</span>
    </div>
  )
}

export default function SystemPage() {
  const [containers, setContainers] = useState([])
  const [system, setSystem] = useState(null)
  const [logs, setLogs] = useState([])
  const [containerFilter, setContainerFilter] = useState('main-bot')
  const [loadingContainers, setLoadingContainers] = useState(true)
  const logsRef = useRef(null)
  const eventSourceRef = useRef(null)
  const { toasts, addToast, removeToast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      const [cRes, sRes] = await Promise.all([
        fetch('/api/docker'),
        fetch('/api/system'),
      ])
      if (cRes.ok) {
        const data = await cRes.json()
        setContainers(Array.isArray(data) ? data : [])
      }
      if (sRes.ok) {
        setSystem(await sRes.json())
      }
    } catch { }
    setLoadingContainers(false)
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [fetchData])

  // SSE logs stream
  useEffect(() => {
    const startStream = () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
      const es = new EventSource(`/api/logs?container=${encodeURIComponent(containerFilter)}`)
      eventSourceRef.current = es

      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          if (data.line) {
            setLogs((prev) => {
              const next = [...prev, data.line]
              return next.length > 500 ? next.slice(-500) : next
            })
          } else if (data.error) {
            setLogs((prev) => [...prev, `[ERROR] ${data.error}`])
          }
        } catch {
          setLogs((prev) => [...prev, e.data])
        }
      }

      es.onerror = () => {
        // Connection dropped, will retry
      }
    }

    setLogs([])
    startStream()

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [containerFilter])

  // Auto-scroll logs
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight
    }
  }, [logs])

  const handleRestart = async (id) => {
    try {
      const res = await fetch(`/api/docker/${id}/restart`, { method: 'POST' })
      if (res.ok) {
        addToast('Kontener zrestartowany', 'success')
        setTimeout(fetchData, 2000)
      } else {
        addToast('Błąd restartu', 'error')
      }
    } catch {
      addToast('Błąd połączenia', 'error')
    }
  }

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
              System
            </h1>
            <p style={{ fontSize: '13px', color: '#555', margin: 0 }}>
              Docker containers, live logs & system metrics — auto-refresh co 5s
            </p>
          </div>

          {/* Containers table */}
          <div
            className="card-hover"
            style={{
              backgroundColor: '#111111',
              border: '1px solid #2d0a0a',
              borderRadius: '10px',
              overflow: 'hidden',
              animation: 'slide-in 0.4s ease-out both',
            }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #2d0a0a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#888', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                </svg>
                Docker Kontenery ({containers.filter(c => c.status === 'running').length}/{containers.length} running)
              </div>
              <button
                onClick={fetchData}
                style={{
                  padding: '5px 12px',
                  backgroundColor: 'transparent',
                  border: '1px solid #2d0a0a',
                  borderRadius: '5px',
                  color: '#555',
                  fontSize: '11px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#DC143C'; e.currentTarget.style.color = '#DC143C' }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d0a0a'; e.currentTarget.style.color = '#555' }}
              >
                Odśwież
              </button>
            </div>
            {loadingContainers ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#555', fontSize: '13px' }}>Ładowanie...</div>
            ) : containers.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#555', fontSize: '13px' }}>Brak kontenerów</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Nazwa', 'Status', 'Obraz', 'Uptime', 'CPU', 'RAM', 'Restarty', ''].map((h) => (
                        <th
                          key={h}
                          style={{
                            padding: '10px 16px',
                            textAlign: 'left',
                            fontSize: '11px',
                            color: '#555',
                            letterSpacing: '0.08em',
                            fontWeight: '600',
                            borderBottom: '1px solid #2d0a0a',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {containers.map((c) => (
                      <ContainerRow key={c.id} container={c} onRestart={handleRestart} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Bottom split: Logs + Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' }}>
            {/* Live Logs */}
            <div
              className="card-hover"
              style={{
                backgroundColor: '#111111',
                border: '1px solid #2d0a0a',
                borderRadius: '10px',
                overflow: 'hidden',
                animation: 'slide-in 0.4s ease-out 150ms both',
              }}
            >
              <div style={{ padding: '14px 18px', borderBottom: '1px solid #2d0a0a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: '#DC143C',
                      animation: 'dot-pulse 1.5s ease-in-out infinite',
                      boxShadow: '0 0 5px rgba(220,20,60,0.6)',
                    }}
                  />
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#888', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Live Logs
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <select
                    value={containerFilter}
                    onChange={(e) => setContainerFilter(e.target.value)}
                    className="input-crimson"
                    style={{ padding: '4px 8px', borderRadius: '5px', fontSize: '11px' }}
                  >
                    <option value="main-bot">main-bot</option>
                    {containers.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setLogs([])}
                    style={{
                      padding: '4px 10px',
                      backgroundColor: 'transparent',
                      border: '1px solid #2d0a0a',
                      borderRadius: '5px',
                      color: '#555',
                      fontSize: '11px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#555'; e.currentTarget.style.color = '#888' }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d0a0a'; e.currentTarget.style.color = '#555' }}
                  >
                    Wyczyść
                  </button>
                </div>
              </div>
              <div
                ref={logsRef}
                className="terminal-box"
                style={{
                  height: '400px',
                  overflowY: 'auto',
                  padding: '12px 16px',
                }}
              >
                {logs.length === 0 ? (
                  <span style={{ color: '#333', fontSize: '12px' }}>Oczekiwanie na logi...</span>
                ) : (
                  logs.map((line, i) => (
                    <LogLine key={i} line={line} index={i} />
                  ))
                )}
              </div>
            </div>

            {/* System Metrics */}
            <div
              className="card-hover"
              style={{
                backgroundColor: '#111111',
                border: '1px solid #2d0a0a',
                borderRadius: '10px',
                padding: '20px',
                animation: 'slide-in 0.4s ease-out 220ms both',
              }}
            >
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#888',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
                Metryki Systemu
              </div>

              {system ? (
                <>
                  <MetricBar
                    label={`CPU — ${system.cpu.cores} rdzeni`}
                    value={system.cpu.usage}
                    max={100}
                  />
                  {system.cpu.temp != null && (
                    <MetricBar
                      label={`Temperatura CPU (${system.cpu.temp}°C)`}
                      value={system.cpu.temp}
                      max={100}
                    />
                  )}
                  {system.load && (
                    <MetricBar
                      label={`Load (1/5/15): ${system.load['1m']} / ${system.load['5m']} / ${system.load['15m']}`}
                      value={system.load['1m']}
                      max={system.cpu.cores || 1}
                    />
                  )}
                  <MetricBar
                    label="RAM"
                    value={system.memory.used}
                    max={system.memory.total}
                    unit="MB"
                  />
                  <MetricBar
                    label="Dysk"
                    value={system.disk.used}
                    max={system.disk.total}
                    unit="GB"
                  />

                  {/* Info grid */}
                  <div
                    style={{
                      marginTop: '20px',
                      paddingTop: '16px',
                      borderTop: '1px solid #1a0505',
                    }}
                  >
                    {[
                      { label: 'CPU model', value: system.cpu.model },
                      { label: 'CPU temp', value: system.cpu.temp != null ? `${system.cpu.temp}°C` : 'N/A' },
                      { label: 'Uptime', value: system.uptime },
                      { label: 'Hostname', value: system.hostname },
                      { label: 'RAM łącznie', value: `${system.memory.total} MB` },
                      { label: 'Dysk łącznie', value: `${system.disk.total} GB` },
                      { label: 'CPU %', value: `${system.cpu.usage}%` },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '7px 0',
                          borderBottom: '1px solid #0d0d0d',
                        }}
                      >
                        <span style={{ fontSize: '12px', color: '#555' }}>{label}</span>
                        <span style={{ fontSize: '12px', color: '#F5F5F5', textAlign: 'right', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {system.topProcesses?.byMemory?.length > 0 && (
                    <div style={{ marginTop: '20px' }}>
                      <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
                        Top procesy (RAM)
                      </div>
                      {system.topProcesses.byMemory.map((p) => (
                        <div
                          key={p.pid}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '12px',
                            color: '#F5F5F5',
                            padding: '4px 0',
                            borderBottom: '1px solid #0d0d0d',
                          }}
                        >
                          <span>
                            {p.name}{' '}
                            <span style={{ color: '#555' }}>({p.user})</span>
                          </span>
                          <span style={{ color: '#F59E0B' }}>
                            {p.memMb} MB
                            <span style={{ color: '#555', marginLeft: '6px' }}>{p.cpu}% CPU</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#555', fontSize: '13px' }}>
                  Dane systemowe niedostępne
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <ToastContainer toasts={toasts} remove={removeToast} />

      <style>{`
        @keyframes dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  )
}
