'use client'

import { useEffect, useState, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import Modal from '@/components/Modal'
import { ToastContainer, useToast } from '@/components/Toast'
import { formatRelativeTime, formatCron } from '@/lib/utils'

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-slider" />
    </label>
  )
}

function EditModal({ job, onClose, onSave }) {
  const [message, setMessage] = useState(job.message || '')
  const [model, setModel] = useState(job.model || '')
  const [schedule, setSchedule] = useState(
    typeof job.schedule === 'object' && job.schedule?.expr
      ? job.schedule.expr
      : (job.schedule || '')
  )
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await onSave(job.id || job.name, { message, model, schedule })
    setSaving(false)
    onClose()
  }

  return (
    <Modal title={`Edytuj: ${job.name || job.id}`} onClose={onClose}>
      <div>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '11px', color: '#888', marginBottom: '6px', letterSpacing: '0.08em' }}>
            HARMONOGRAM (CRON)
          </label>
          <input
            type="text"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className="input-crimson"
            placeholder="np. 0 6 * * *"
            style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', fontSize: '13px' }}
          />
          {schedule && (
            <div style={{ fontSize: '11px', color: '#555', marginTop: '4px' }}>
              {formatCron(schedule)}
            </div>
          )}
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '11px', color: '#888', marginBottom: '6px', letterSpacing: '0.08em' }}>
            MODEL
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="input-crimson"
            style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', fontSize: '13px' }}
          >
            <option value="">-- brak --</option>
            <option value="claude-opus-4-5">claude-opus-4-5</option>
            <option value="claude-sonnet-4-5">claude-sonnet-4-5</option>
            <option value="claude-haiku-3-5">claude-haiku-3-5</option>
            <option value="gpt-4o">gpt-4o</option>
            <option value="gpt-4o-mini">gpt-4o-mini</option>
            <option value="deepseek-chat">deepseek-chat</option>
            <option value="deepseek-reasoner">deepseek-reasoner</option>
          </select>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '11px', color: '#888', marginBottom: '6px', letterSpacing: '0.08em' }}>
            WIADOMOŚĆ
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input-crimson"
            rows={6}
            placeholder="Treść wiadomości do agenta..."
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '9px 18px',
              backgroundColor: 'transparent',
              border: '1px solid #2d0a0a',
              borderRadius: '6px',
              color: '#888',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#555'; e.currentTarget.style.color = '#F5F5F5' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d0a0a'; e.currentTarget.style.color = '#888' }}
          >
            Anuluj
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-crimson"
            style={{ padding: '9px 18px', borderRadius: '6px', fontSize: '13px', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}
          >
            {saving ? 'Zapisuję...' : 'Zapisz'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function CronPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [editJob, setEditJob] = useState(null)
  const { toasts, addToast, removeToast } = useToast()

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch('/api/cron')
      const data = await res.json()
      setJobs(Array.isArray(data) ? data : [])
    } catch {
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const handleToggle = async (jobId, enabled) => {
    try {
      const res = await fetch(`/api/cron/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      })
      if (res.ok) {
        setJobs((prev) =>
          prev.map((j) => (String(j.id) === String(jobId) || j.name === jobId ? { ...j, enabled } : j))
        )
        addToast(`Job ${enabled ? 'włączony' : 'wyłączony'}`, 'success')
      } else {
        addToast('Błąd aktualizacji', 'error')
      }
    } catch {
      addToast('Błąd połączenia', 'error')
    }
  }

  const handleSave = async (jobId, updates) => {
    try {
      const res = await fetch(`/api/cron/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        const data = await res.json()
        setJobs((prev) =>
          prev.map((j) =>
            String(j.id) === String(jobId) || j.name === jobId ? { ...j, ...data.job } : j
          )
        )
        addToast('Zapisano zmiany', 'success')
      } else {
        addToast('Błąd zapisu', 'error')
      }
    } catch {
      addToast('Błąd połączenia', 'error')
    }
  }

  const getStatusColor = (status) => {
    if (status === 'ok') return '#22C55E'
    if (status === 'error') return '#EF4444'
    return '#555'
  }

  const getStatusBg = (status) => {
    if (status === 'ok') return 'rgba(34,197,94,0.1)'
    if (status === 'error') return 'rgba(239,68,68,0.1)'
    return 'rgba(85,85,85,0.1)'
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#F5F5F5', margin: '0 0 4px 0' }}>
                Cron Jobs
              </h1>
              <p style={{ fontSize: '13px', color: '#555', margin: 0 }}>
                {jobs.filter((j) => j.enabled !== false).length} aktywnych z {jobs.length}
              </p>
            </div>
            <button
              onClick={fetchJobs}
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
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#DC143C'; e.currentTarget.style.color = '#DC143C' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d0a0a'; e.currentTarget.style.color = '#888' }}
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Odśwież
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px', color: '#555', fontSize: '13px' }}>
              Ładowanie...
            </div>
          ) : jobs.length === 0 ? (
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
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
              <div style={{ fontSize: '14px' }}>Brak zaplanowanych zadań</div>
              <div style={{ fontSize: '12px', marginTop: '6px' }}>Sprawdź /bots/main-bot/config/cron/jobs.json</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {jobs.map((job, i) => (
                <div
                  key={job.id || job.name || i}
                  className="card-hover"
                  style={{
                    backgroundColor: '#111111',
                    border: '1px solid #2d0a0a',
                    borderRadius: '10px',
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    animation: `slide-in 0.4s ease-out ${i * 50}ms both`,
                    opacity: job.enabled === false ? 0.6 : 1,
                  }}
                >
                  {/* Toggle */}
                  <div style={{ flexShrink: 0 }}>
                    <Toggle
                      checked={job.enabled !== false}
                      onChange={(val) => handleToggle(String(job.id || job.name), val)}
                    />
                  </div>

                  {/* Job info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#F5F5F5' }}>
                        {job.name || job.id}
                      </span>
                      {job.agent && (
                        <span
                          style={{
                            fontSize: '10px',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            backgroundColor: 'rgba(220,20,60,0.1)',
                            color: '#DC143C',
                            border: '1px solid rgba(220,20,60,0.3)',
                          }}
                        >
                          {job.agent}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: '#555', fontFamily: 'monospace' }} suppressHydrationWarning>
                      {job.schedule ? (
                        <>
                          <span style={{ color: '#888' }}>
                            {typeof job.schedule === 'object' && job.schedule.expr ? job.schedule.expr : job.schedule}
                          </span>
                          <span style={{ color: '#444', marginLeft: '8px' }}>— {formatCron(job.schedule)}</span>
                        </>
                      ) : (
                        'brak harmonogramu'
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexShrink: 0 }}>
                    {/* Last run */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', color: '#555', marginBottom: '2px' }}>Ostatnie</div>
                      <div style={{ fontSize: '12px', color: '#F5F5F5' }} suppressHydrationWarning>
                        {job.lastRun ? formatRelativeTime(job.lastRun) : 'nigdy'}
                      </div>
                    </div>

                    {/* Duration */}
                    {job.lastDuration != null && (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '10px', color: '#555', marginBottom: '2px' }}>Czas</div>
                        <div style={{ fontSize: '12px', color: '#F5F5F5' }}>
                          {job.lastDuration < 1000 ? `${job.lastDuration}ms` : `${(job.lastDuration / 1000).toFixed(1)}s`}
                        </div>
                      </div>
                    )}

                    {/* Status badge */}
                    <div>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '4px 10px',
                          borderRadius: '5px',
                          backgroundColor: getStatusBg(job.lastStatus),
                          color: getStatusColor(job.lastStatus),
                          border: `1px solid ${getStatusColor(job.lastStatus)}40`,
                          display: 'block',
                          textAlign: 'center',
                          minWidth: '50px',
                        }}
                      >
                        {job.lastStatus || 'brak'}
                      </span>
                    </div>

                    {/* Edit button */}
                    <button
                      onClick={() => setEditJob(job)}
                      style={{
                        padding: '7px 14px',
                        backgroundColor: 'transparent',
                        border: '1px solid #2d0a0a',
                        borderRadius: '6px',
                        color: '#888',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.2s ease',
                        whiteSpace: 'nowrap',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#DC143C'; e.currentTarget.style.color = '#DC143C' }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2d0a0a'; e.currentTarget.style.color = '#888' }}
                    >
                      <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edytuj
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {editJob && (
        <EditModal
          job={editJob}
          onClose={() => setEditJob(null)}
          onSave={handleSave}
        />
      )}

      <ToastContainer toasts={toasts} remove={removeToast} />
    </div>
  )
}
