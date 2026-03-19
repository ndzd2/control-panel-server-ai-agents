import fs from 'fs'
import path from 'path'

const BOTS_PATH = process.env.BOTS_PATH || '/bots'
const MAIN_BOT = path.join(BOTS_PATH, 'main-bot')
const CONFIG_DIR = path.join(MAIN_BOT, 'config')
const OPENCLAW_JSON = path.join(CONFIG_DIR, 'openclaw.json')
const JOBS_JSON = path.join(CONFIG_DIR, 'cron', 'jobs.json')
const AGENTS_DIR = path.join(CONFIG_DIR, 'agents')

function maskApiKeys(obj) {
  if (typeof obj !== 'object' || obj === null) return obj
  if (Array.isArray(obj)) return obj.map(maskApiKeys)
  const result = {}
  for (const [key, value] of Object.entries(obj)) {
    const lk = key.toLowerCase()
    if (
      (lk.includes('apikey') || lk.includes('api_key') || lk.includes('token') || lk.includes('secret')) &&
      typeof value === 'string' &&
      value.length > 0
    ) {
      result[key] = '***'
    } else {
      result[key] = maskApiKeys(value)
    }
  }
  return result
}

function mergePreservingKeys(incoming, original) {
  if (typeof incoming !== 'object' || incoming === null) return incoming
  if (Array.isArray(incoming)) {
    return incoming.map((item, i) =>
      Array.isArray(original) ? mergePreservingKeys(item, original[i]) : item
    )
  }
  const result = {}
  for (const [key, value] of Object.entries(incoming)) {
    const lk = key.toLowerCase()
    if (
      (lk.includes('apikey') || lk.includes('api_key') || lk.includes('token') || lk.includes('secret')) &&
      value === '***' &&
      original &&
      original[key] !== undefined
    ) {
      result[key] = original[key]
    } else if (typeof value === 'object' && value !== null) {
      result[key] = mergePreservingKeys(value, original ? original[key] : undefined)
    } else {
      result[key] = value
    }
  }
  return result
}

export function readConfig() {
  try {
    const raw = fs.readFileSync(OPENCLAW_JSON, 'utf-8')
    const data = JSON.parse(raw)
    return maskApiKeys(data)
  } catch {
    return {}
  }
}

export function readConfigRaw() {
  try {
    const raw = fs.readFileSync(OPENCLAW_JSON, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

export function writeConfig(incoming) {
  const original = readConfigRaw()
  const merged = mergePreservingKeys(incoming, original)
  fs.mkdirSync(path.dirname(OPENCLAW_JSON), { recursive: true })
  fs.writeFileSync(OPENCLAW_JSON, JSON.stringify(merged, null, 2), 'utf-8')
}

export function readJobs() {
  try {
    const raw = fs.readFileSync(JOBS_JSON, 'utf-8')
    const data = JSON.parse(raw)
    // jobs.json format: { version: 1, jobs: [...] }
    return data.jobs || data || []
  } catch {
    return []
  }
}

export function writeJobs(data) {
  fs.mkdirSync(path.dirname(JOBS_JSON), { recursive: true })
  fs.writeFileSync(JOBS_JSON, JSON.stringify(data, null, 2), 'utf-8')
}

export function readAgents() {
  try {
    if (!fs.existsSync(AGENTS_DIR)) return []
    const entries = fs.readdirSync(AGENTS_DIR, { withFileTypes: true })
    const agents = []

    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const agentId = entry.name
      const agentDir = path.join(AGENTS_DIR, agentId)
      const sessionsFile = path.join(agentDir, 'sessions', 'sessions.json')

      let lastActivity = null
      let sessionCount = 0
      let sessionId = null

      try {
        if (fs.existsSync(sessionsFile)) {
          const raw = fs.readFileSync(sessionsFile, 'utf-8')
          const sessData = JSON.parse(raw)

          // sessions.json format: { "agent:id:...:name": { sessionId, updatedAt, ... }, ... }
          if (typeof sessData === 'object' && !Array.isArray(sessData)) {
            const sessions = Object.values(sessData)
            sessionCount = sessions.length

            // Find most recent session by updatedAt/lastActivity
            if (sessions.length > 0) {
              const sorted = [...sessions].sort((a, b) => {
                const ta = new Date(a.lastActivity || a.updatedAt || 0).getTime()
                const tb = new Date(b.lastActivity || b.updatedAt || 0).getTime()
                return tb - ta
              })
              if (sorted.length > 0) {
                lastActivity = sorted[0].lastActivity || sorted[0].updatedAt || null
                sessionId = sorted[0].sessionId || null
              }
            }
          } else if (Array.isArray(sessData)) {
            // fallback for array format
            sessionCount = sessData.length
            const sorted = [...sessData].sort((a, b) => {
              const ta = new Date(a.lastActivity || a.updatedAt || 0).getTime()
              const tb = new Date(b.lastActivity || b.updatedAt || 0).getTime()
              return tb - ta
            })
            if (sorted.length > 0) {
              lastActivity = sorted[0].lastActivity || sorted[0].updatedAt || null
              sessionId = sorted[0].id || sorted[0].sessionId || null
            }
          } else if (typeof sessData === 'object') {
            // single session object
            lastActivity = sessData.lastActivity || sessData.updatedAt || null
            sessionId = sessData.id || sessData.sessionId || null
            sessionCount = 1
          }
        }
      } catch {
        // ignore session read errors
      }

      agents.push({ id: agentId, lastActivity, sessionCount, sessionId })
    }

    return agents
  } catch {
    return []
  }
}

export function readSoul(agentId) {
  try {
    const soulPath = path.join(MAIN_BOT, `workspace-${agentId}`, 'SOUL.md')
    return fs.readFileSync(soulPath, 'utf-8')
  } catch {
    return ''
  }
}

export function writeSoul(agentId, content) {
  const soulPath = path.join(MAIN_BOT, `workspace-${agentId}`, 'SOUL.md')
  fs.mkdirSync(path.dirname(soulPath), { recursive: true })
  fs.writeFileSync(soulPath, content, 'utf-8')
}

export function readSetup() {
  try {
    const setupPath = path.join(BOTS_PATH, 'SETUP.md')
    return fs.readFileSync(setupPath, 'utf-8')
  } catch {
    return '# SETUP.md\n\nPlik nie został znaleziony.'
  }
}

export function readLastMessages(agentId, count = 10) {
  try {
    const workspaceDir = path.join(MAIN_BOT, `workspace-${agentId}`)
    // Try to find a JSONL session file
    const candidates = [
      path.join(workspaceDir, 'session.jsonl'),
      path.join(workspaceDir, 'messages.jsonl'),
      path.join(workspaceDir, 'history.jsonl'),
    ]

    // Also check agents sessions directory for jsonl files
    const agentDir = path.join(AGENTS_DIR, agentId)
    const sessionsDir = path.join(agentDir, 'sessions')
    if (fs.existsSync(sessionsDir)) {
      const files = fs.readdirSync(sessionsDir).filter((f) => f.endsWith('.jsonl'))
      if (files.length > 0) {
        // Sort by mtime descending, take latest
        const sorted = files
          .map((f) => ({ f, mtime: fs.statSync(path.join(sessionsDir, f)).mtimeMs }))
          .sort((a, b) => b.mtime - a.mtime)
        candidates.unshift(path.join(sessionsDir, sorted[0].f))
      }
    }

    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8')
        const lines = raw.split('\n').filter((l) => l.trim())
        const lastLines = lines.slice(-Math.max(count * 2, 20))
        const messages = []
        for (const line of lastLines) {
          try {
            const obj = JSON.parse(line)
            if (obj.role && obj.content !== undefined) {
              messages.push({ role: obj.role, content: obj.content })
            }
          } catch {
            // skip malformed lines
          }
        }
        return messages.slice(-count)
      }
    }
    return []
  } catch {
    return []
  }
}
