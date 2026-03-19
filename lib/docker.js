import Dockerode from 'dockerode'

let docker

function getDocker() {
  if (!docker) {
    docker = new Dockerode({ socketPath: '/var/run/docker.sock' })
  }
  return docker
}

function parseUptime(startedAt) {
  if (!startedAt) return 'unknown'
  const start = new Date(startedAt)
  const now = new Date()
  const diffMs = now - start
  const seconds = Math.floor(diffMs / 1000)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${minutes % 60}m`
  const days = Math.floor(hours / 24)
  return `${days}d ${hours % 24}h`
}

function calcCpuPercent(stats) {
  try {
    const cpuDelta =
      stats.cpu_stats.cpu_usage.total_usage -
      stats.precpu_stats.cpu_usage.total_usage
    const systemDelta =
      stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage
    const numCpus =
      stats.cpu_stats.online_cpus ||
      (stats.cpu_stats.cpu_usage.percpu_usage || [1]).length
    if (systemDelta <= 0 || cpuDelta < 0) return 0
    return ((cpuDelta / systemDelta) * numCpus * 100).toFixed(2)
  } catch {
    return 0
  }
}

function calcMemory(stats) {
  try {
    const used = stats.memory_stats.usage - (stats.memory_stats.stats?.cache || 0)
    const limit = stats.memory_stats.limit
    return {
      used: Math.round(used / 1024 / 1024),
      limit: Math.round(limit / 1024 / 1024),
      percent: ((used / limit) * 100).toFixed(1),
    }
  } catch {
    return { used: 0, limit: 0, percent: '0.0' }
  }
}

export async function getContainers() {
  const d = getDocker()
  const containers = await d.listContainers({ all: true })

  const results = await Promise.all(
    containers.map(async (c) => {
      const info = await d.getContainer(c.Id).inspect()
      let cpuPercent = 0
      let memory = { used: 0, limit: 0, percent: '0.0' }

      if (c.State === 'running') {
        try {
          const stats = await new Promise((resolve, reject) => {
            d.getContainer(c.Id).stats({ stream: false }, (err, data) => {
              if (err) reject(err)
              else resolve(data)
            })
          })
          cpuPercent = calcCpuPercent(stats)
          memory = calcMemory(stats)
        } catch {
          // stats unavailable
        }
      }

      return {
        id: c.Id,
        shortId: c.Id.slice(0, 12),
        name: (c.Names[0] || '').replace(/^\//, ''),
        image: c.Image,
        status: c.State,
        statusText: c.Status,
        uptime: c.State === 'running' ? parseUptime(info.State.StartedAt) : '-',
        startedAt: info.State.StartedAt,
        restartCount: info.RestartCount || 0,
        cpuPercent,
        memory,
      }
    })
  )

  return results
}

export async function restartContainer(id) {
  const d = getDocker()
  await d.getContainer(id).restart()
}

export async function getContainerLogs(id, tail = 100) {
  const d = getDocker()
  const logs = await new Promise((resolve, reject) => {
    d.getContainer(id).logs(
      { stdout: true, stderr: true, tail, timestamps: true },
      (err, data) => {
        if (err) reject(err)
        else resolve(data)
      }
    )
  })

  if (Buffer.isBuffer(logs)) {
    return demuxDockerLogs(logs)
  }
  return logs
}

export async function getContainerStats(id) {
  const d = getDocker()
  const stats = await new Promise((resolve, reject) => {
    d.getContainer(id).stats({ stream: false }, (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
  return {
    cpuPercent: calcCpuPercent(stats),
    memory: calcMemory(stats),
  }
}

export function streamLogs(id, callback, signal) {
  const d = getDocker()
  d.getContainer(id).logs(
    { stdout: true, stderr: true, follow: true, tail: 50, timestamps: true },
    (err, stream) => {
      if (err) {
        callback(null, err)
        return
      }

      if (signal) {
        signal.addEventListener('abort', () => {
          try { stream.destroy() } catch {}
        })
      }

      // Docker multiplexed stream: 8-byte header per frame
      let buf = Buffer.alloc(0)
      stream.on('data', (chunk) => {
        buf = Buffer.concat([buf, chunk])
        while (buf.length >= 8) {
          const size = buf.readUInt32BE(4)
          if (buf.length < 8 + size) break
          const line = buf.slice(8, 8 + size).toString('utf-8').trimEnd()
          buf = buf.slice(8 + size)
          if (line) callback(line)
        }
      })

      stream.on('error', (e) => callback(null, e))
      stream.on('end', () => callback(null, null, true))
    }
  )
}

function demuxDockerLogs(buffer) {
  const lines = []
  let offset = 0
  while (offset < buffer.length - 8) {
    const size = buffer.readUInt32BE(offset + 4)
    if (offset + 8 + size > buffer.length) break
    const line = buffer.slice(offset + 8, offset + 8 + size).toString('utf-8').trimEnd()
    if (line) lines.push(line)
    offset += 8 + size
  }
  return lines.join('\n')
}
