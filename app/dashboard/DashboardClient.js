'use client'

import { useEffect, useState } from 'react'
import { formatRelativeTime } from '@/lib/utils'

function StatCard({ label, value, unit, dotColor, subtext, delay = 0 }) {
  const [displayed, setDisplayed] = useState(0)
  const numericVal = parseFloat(value) || 0

  useEffect(() => {
    if (numericVal === 0) return
    const duration = 800
    const steps = 30
    const increment = numericVal / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= numericVal) {
        setDisplayed(numericVal)
        clearInterval(timer)
      } else {
        setDisplayed(Math.round(current * 10) / 10)
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [numericVal])

  return (
    <div
      className="card-hover"
      suppressHydrationWarning
      style={{
        backgroundColor: '#111111',
        border: '1px solid #2d0a0a',
        borderRadius: '10px',
        padding: '20px 24px',
        animation: `slide-in 0.4s ease-out ${delay}ms both`,
      }}
    >
      <div style={{ fontSize: '11px', color: '#555', letterSpacing: '0.1em', marginBottom: '12px', textTransform: 'uppercase' }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
        <span style={{ fontSize: '32px', fontWeight: '700', color: '#F5F5F5', lineHeight: 1 }}>
          {displayed % 1 === 0 ? Math.round(displayed) : displayed.toFixed(1)}
        </span>
        {unit && <span style={{ fontSize: '14px', color: '#888' }}>{unit}</span>}
        {dotColor && (
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: dotColor,
              display: 'inline-block',
              marginLeft: '4px',
              animation: 'dot-pulse 1.5s ease-in-out infinite',
              boxShadow: `0 0 6px ${dotColor}`,
            }}
          />
        )}
      </div>
      {subtext && (
        <div style={{ fontSize: '12px', color: '#555', marginTop: '6px' }}>{subtext}</div>
      )}
    </div>
  )
}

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

export default function DashboardClient({ agents: initialAgents, system: initialSystem, containers: initialContainers, jobs: initialJobs }) {
  const [agents, setAgents] = useState(initialAgents)
  const [system, setSystem] = useState(initialSystem)
  const [containers, setContainers] = useState(initialContainers)
  const [jobs, setJobs] = useState(initialJobs)

  useEffect(() => {
    const refresh = async () => {
      try {
        const [a, s, c, j] = await Promise.all([
          fetch('/api/agents').then(r => r.json()),
          fetch('/api/system').then(r => r.json()),
          fetch('/api/docker').then(r => r.json()),
          fetch('/api/cron').then(r => r.json()),
        ])
        if (Array.isArray(a)) setAgents(a)
        if (s && !s.error) setSystem(s)
        if (Array.isArray(c)) setContainers(c)
        if (Array.isArray(j)) setJobs(j)
      } catch { }
    }
    const interval = setInterval(refresh, 10000)
    return () => clearInterval(interval)
  }, [])

  const runningContainers = containers.filter((c) => c.status === 'running').length
  const activeAgents = agents.filter((a) => {
    if (!a.lastActivity) return false
    const diff = Date.now() - new Date(a.lastActivity).getTime()
    return diff < 3600000
  }).length

  const lastJob = jobs
    .filter((j) => j.lastRun)
    .sort((a, b) => new Date(b.lastRun) - new Date(a.lastRun))[0]

  const cpuUsage = system?.cpu?.usage || 0

  // Docker health metrics
  const dockerTotal = containers.length
  const dockerRunning = runningContainers
  const dockerRestarts = containers.reduce((sum, c) => sum + (c.restartCount || 0), 0)

  // Cron success metrics (based on lastStatus of jobs that have run)
  const jobsWithRun = jobs.filter((j) => j.lastRun)
  const cronOk = jobsWithRun.filter((j) => j.lastStatus === 'ok').length
  const cronTotal = jobsWithRun.length
  const cronFail = cronTotal - cronOk
  const cronSuccessPct = cronTotal > 0 ? Math.round((cronOk / cronTotal) * 100) : null

  // Agent activity summary
  const totalSessions = agents.reduce((sum, a) => sum + (a.sessionCount || 0), 0)

  return (
    <div className="page-enter">
      {/* Page header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#F5F5F5', margin: '0 0 4px 0' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: '13px', color: '#555', margin: 0 }}>
          OpenClaw System Overview — {new Date().toLocaleDateString('pl-PL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <StatCard
          label="Kontenery"
          value={runningContainers}
          dotColor={runningContainers > 0 ? '#22C55E' : '#EF4444'}
          subtext={`${containers.length} łącznie`}
          delay={0}
        />
        <StatCard
          label="Agenci"
          value={agents.length}
          dotColor={activeAgents > 0 ? '#DC143C' : '#555'}
          subtext={`${activeAgents} aktywnych`}
          delay={80}
        />
        <StatCard
          label="Ostatni Cron"
          value={lastJob ? '' : 0}
          subtext={lastJob ? formatRelativeTime(lastJob.lastRun) : 'brak historii'}
          suppressHydrationWarning
          dotColor={lastJob?.lastStatus === 'ok' ? '#22C55E' : lastJob ? '#EF4444' : '#555'}
          delay={160}
        />
        <StatCard
          label="CPU"
          value={cpuUsage}
          unit="%"
          dotColor={cpuUsage > 80 ? '#EF4444' : cpuUsage > 50 ? '#F59E0B' : '#22C55E'}
          subtext={system?.cpu?.model ? system.cpu.model.substring(0, 20) + '…' : ''}
          delay={240}
        />
      </div>

      {/* Main content grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Agents list */}
        <div
          className="card-hover"
          style={{
            backgroundColor: '#111111',
            border: '1px solid #2d0a0a',
            borderRadius: '10px',
            padding: '20px',
            animation: 'slide-in 0.5s ease-out 300ms both',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#888',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
            Status Agentów
          </div>
          <div>
            {agents.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#555', textAlign: 'center', padding: '24px 0' }}>
                Brak agentów
              </div>
            ) : (
              agents.map((agent, i) => {
                const isActive = agent.lastActivity &&
                  Date.now() - new Date(agent.lastActivity).getTime() < 3600000
                return (
                  <div
                    key={agent.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 0',
                      borderBottom: i < agents.length - 1 ? '1px solid #1a0505' : 'none',
                      animation: `fade-in-up 0.3s ease-out ${i * 60}ms both`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: isActive ? '#22C55E' : '#DC143C',
                          flexShrink: 0,
                          animation: isActive ? 'dot-pulse 1.5s ease-in-out infinite' : 'dot-pulse 3s ease-in-out infinite',
                          boxShadow: isActive ? '0 0 6px rgba(34,197,94,0.6)' : '0 0 4px rgba(220,20,60,0.4)',
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: '600', color: '#F5F5F5' }}>
                          {agent.name || agent.id}
                        </div>
                        {agent.model && (
                          <div style={{ fontSize: '11px', color: '#555' }}>{agent.model}</div>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: '#F5F5F5' }} suppressHydrationWarning>
                        {agent.lastActivity ? formatRelativeTime(agent.lastActivity) : 'nieaktywny'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#333' }}>
                        {agent.sessionCount} sesji
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* System metrics */}
        <div
          className="card-hover"
          style={{
            backgroundColor: '#111111',
            border: '1px solid #2d0a0a',
            borderRadius: '10px',
            padding: '20px',
            animation: 'slide-in 0.5s ease-out 380ms both',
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
                label="CPU"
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
              <MetricBar
                label={`RAM (${system.memory.used} / ${system.memory.total} MB)`}
                value={system.memory.used}
                max={system.memory.total}
              />
              <MetricBar
                label={`Dysk (${system.disk.used} / ${system.disk.total} GB)`}
                value={system.disk.used}
                max={system.disk.total}
              />

              <div
                style={{
                  marginTop: '20px',
                  paddingTop: '16px',
                  borderTop: '1px solid #1a0505',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Uptime</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>{system.uptime}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Host</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>{system.hostname}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>CPU rdzenie</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>{system.cpu.cores}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>CPU temp</div>
                  <div style={{ fontSize: '13px', color: system.cpu.temp > 80 ? '#EF4444' : system.cpu.temp > 60 ? '#F59E0B' : '#22C55E' }}>
                    {system.cpu.temp != null ? `${system.cpu.temp}°C` : 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Load 1/5/15</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>
                    {system.load
                      ? `${system.load['1m']} / ${system.load['5m']} / ${system.load['15m']}`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>RAM %</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>{system.memory.percent}%</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Docker</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>
                    {dockerTotal > 0 ? `${dockerRunning} / ${dockerTotal} running, restarty ${dockerRestarts}` : 'brak kontenerów'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Cron OK</div>
                  <div style={{ fontSize: '13px', color: cronSuccessPct == null ? '#555' : cronFail > 0 ? '#F59E0B' : '#22C55E' }}>
                    {cronSuccessPct == null
                      ? 'brak danych'
                      : `${cronSuccessPct}% (${cronOk}/${cronTotal}, błędy: ${cronFail})`}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Agenci aktywni</div>
                  <div style={{ fontSize: '13px', color: '#F5F5F5' }}>
                    {`${activeAgents} / ${agents.length}`} &mdash; {totalSessions} sesji łącznie
                  </div>
                </div>
                {system.topProcesses?.byMemory?.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', color: '#555', marginBottom: '2px' }}>Top RAM proces</div>
                    <div style={{ fontSize: '13px', color: '#F5F5F5' }}>
                      {`${system.topProcesses.byMemory[0].name} (${system.topProcesses.byMemory[0].memMb} MB)`}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ fontSize: '13px', color: '#555', textAlign: 'center', padding: '24px 0' }}>
              Dane systemowe niedostępne
            </div>
          )}
        </div>

        {/* Containers quick view */}
        <div
          className="card-hover"
          style={{
            backgroundColor: '#111111',
            border: '1px solid #2d0a0a',
            borderRadius: '10px',
            padding: '20px',
            animation: 'slide-in 0.5s ease-out 440ms both',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#888',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
            </svg>
            Docker Kontenery
          </div>
          {containers.length === 0 ? (
            <div style={{ fontSize: '13px', color: '#555', textAlign: 'center', padding: '24px 0' }}>
              Brak kontenerów
            </div>
          ) : (
            containers.slice(0, 6).map((c, i) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: i < containers.length - 1 ? '1px solid #1a0505' : 'none',
                  animation: `fade-in-up 0.3s ease-out ${i * 50}ms both`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: c.status === 'running' ? '#22C55E' : c.status === 'restarting' ? '#F59E0B' : '#EF4444',
                      boxShadow: c.status === 'running' ? '0 0 5px rgba(34,197,94,0.6)' : 'none',
                      animation: c.status === 'running' ? 'dot-pulse 2s ease-in-out infinite' : 'none',
                    }}
                  />
                  <span style={{ fontSize: '13px', color: '#F5F5F5' }}>{c.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '11px', color: '#555' }}>{c.uptime}</span>
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      backgroundColor: c.status === 'running' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      color: c.status === 'running' ? '#22C55E' : '#EF4444',
                      border: `1px solid ${c.status === 'running' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                    }}
                  >
                    {c.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cron quick view */}
        <div
          className="card-hover"
          style={{
            backgroundColor: '#111111',
            border: '1px solid #2d0a0a',
            borderRadius: '10px',
            padding: '20px',
            animation: 'slide-in 0.5s ease-out 500ms both',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#888',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 3" />
            </svg>
            Cron Jobs
          </div>
          {jobs.length === 0 ? (
            <div style={{ fontSize: '13px', color: '#555', textAlign: 'center', padding: '24px 0' }}>
              Brak zaplanowanych zadań
            </div>
          ) : (
            jobs.slice(0, 5).map((job, i) => (
              <div
                key={job.id || job.name || i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: i < jobs.length - 1 ? '1px solid #1a0505' : 'none',
                  animation: `fade-in-up 0.3s ease-out ${i * 50}ms both`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: job.enabled !== false ? '#22C55E' : '#555',
                    }}
                  />
                  <span style={{ fontSize: '13px', color: '#F5F5F5' }}>{job.name || job.id}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {job.lastRun && (
                    <span style={{ fontSize: '11px', color: '#555' }} suppressHydrationWarning>
                      {formatRelativeTime(job.lastRun)}
                    </span>
                  )}
                  {job.lastStatus && (
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: job.lastStatus === 'ok' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                        color: job.lastStatus === 'ok' ? '#22C55E' : '#EF4444',
                      }}
                    >
                      {job.lastStatus}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  )
}
