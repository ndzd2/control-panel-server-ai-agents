import Sidebar from '@/components/Sidebar'
import DashboardClient from './DashboardClient'
import { readAgents, readJobs, readConfigRaw } from '@/lib/data'

async function getSystemData() {
  try {
    const si = (await import('systeminformation')).default
    const os = await import('os')
    const [load, mem, disk, cpuInfo] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
      si.cpu(),
    ])
    const mainDisk = disk.find((d) => d.mount === '/') || disk[0] || {}
    const uptimeSeconds = os.default.uptime()
    const hours = Math.floor(uptimeSeconds / 3600)
    const minutes = Math.floor((uptimeSeconds % 3600) / 60)
    const days = Math.floor(hours / 24)
    return {
      cpu: {
        usage: Math.round(load.currentLoad * 10) / 10,
        cores: cpuInfo.cores || os.default.cpus().length,
        model: cpuInfo.brand || cpuInfo.manufacturer || 'Unknown',
      },
      memory: {
        total: Math.round(mem.total / 1024 / 1024),
        used: Math.round((mem.total - mem.available) / 1024 / 1024),
        percent: Math.round(((mem.total - mem.available) / mem.total) * 100),
      },
      disk: {
        total: Math.round((mainDisk.size || 0) / 1024 / 1024 / 1024),
        used: Math.round((mainDisk.used || 0) / 1024 / 1024 / 1024),
        percent: Math.round(mainDisk.use || 0),
      },
      uptime: days > 0 ? `${days}d ${hours % 24}h ${minutes}m` : `${hours}h ${minutes}m`,
      hostname: os.default.hostname(),
    }
  } catch {
    return null
  }
}

async function getContainersData() {
  try {
    const { getContainers } = await import('@/lib/docker')
    return await getContainers()
  } catch {
    return []
  }
}

export default async function DashboardPage() {
  const [system, containers] = await Promise.all([
    getSystemData(),
    getContainersData(),
  ])

  const configRaw = readConfigRaw()
  const agentDirs = readAgents()
  const agentList = configRaw?.agents?.list || []; const defaults = configRaw?.agents?.defaults || {}; const configAgents = {}; for (const a of agentList) { if (a.id) configAgents[a.id] = a }
  const agents = agentDirs.map((agent) => {
    const cfgAgent = configAgents[agent.id] || {}
    return {
      ...agent,
      name: cfgAgent.name || agent.id,
      model: (function (m) { return !m ? null : typeof m === "string" ? m : m.primary || null })(cfgAgent.model || defaults.model),
      enabled: cfgAgent.enabled !== false,
    }
  })
  for (const cfgAgent of agentList) {
    if (!agents.find((a) => a.id === cfgAgent.id)) {
      agents.push({
        id: cfgAgent.id,
        name: cfgAgent.name || cfgAgent.id,
        model: (function (m) { return !m ? null : typeof m === "string" ? m : m.primary || null })(cfgAgent.model || defaults.model),
        enabled: cfgAgent.enabled !== false,
        lastActivity: null,
        sessionCount: 0,
        sessionId: null,
      })
    }
  }

  const jobs = readJobs()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
      <Sidebar />
      <main style={{
        marginLeft: '240px',
        flex: 1,
        padding: '28px',
        minHeight: '100vh',
        '@media (max-width: 768px)': {
          marginLeft: '0',
          paddingTop: '84px',
          padding: '16px',
        }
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
        <DashboardClient
          agents={agents}
          system={system}
          containers={containers}
          jobs={Array.isArray(jobs) ? jobs : []}
        />
      </main>
    </div>
  )
}
