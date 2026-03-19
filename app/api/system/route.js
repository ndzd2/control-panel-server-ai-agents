import { NextResponse } from 'next/server'
import si from 'systeminformation'
import os from 'os'

export async function GET() {
  try {
    const [load, mem, disk, cpuInfo, temp, processes] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
      si.cpu(),
      si.cpuTemperature(),
      si.processes(),
    ])

    // Pick main disk (largest or /)
    const mainDisk = disk.find((d) => d.mount === '/') || disk[0] || {}

    const uptimeSeconds = os.uptime()
    const hours = Math.floor(uptimeSeconds / 3600)
    const minutes = Math.floor((uptimeSeconds % 3600) / 60)
    const days = Math.floor(hours / 24)
    const uptimeStr =
      days > 0
        ? `${days}d ${hours % 24}h ${minutes}m`
        : `${hours}h ${minutes}m`

    // Convert temperature if it's in Fahrenheit (> 100 means Fahrenheit on some setups)
    let tempC = null
    if (temp && typeof temp.main === 'number') {
      let t = temp.main
      if (t > 100) {
        t = (t - 32) * 5 / 9
      }
      tempC = Math.round(t * 10) / 10
    }

    // Load averages (1, 5, 15 min)
    const [load1, load5, load15] = os.loadavg()

    // Top processes by memory usage (MB)
    const topProcessesByMemory = Array.isArray(processes?.list)
      ? processes.list
        .filter((p) => p && typeof p.memRss === 'number')
        .sort((a, b) => (b.memRss || 0) - (a.memRss || 0))
        .slice(0, 10)
        .map((p) => ({
          pid: p.pid,
          name: p.name,
          user: p.user,
          cpu: Math.round((p.cpu || 0) * 10) / 10,
          memMb: p.memRss ? Math.round(p.memRss / 1024) : 0,
          state: p.state,
        }))
      : []

    return NextResponse.json({
      cpu: {
        usage: Math.round(load.currentLoad * 10) / 10,
        cores: cpuInfo.cores || os.cpus().length,
        model: cpuInfo.brand || cpuInfo.manufacturer || os.cpus()[0]?.model || 'Unknown',
        temp: tempC,
      },
      load: {
        '1m': Math.round(load1 * 100) / 100,
        '5m': Math.round(load5 * 100) / 100,
        '15m': Math.round(load15 * 100) / 100,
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
      topProcesses: {
        byMemory: topProcessesByMemory,
      },
      uptime: uptimeStr,
      hostname: os.hostname(),
    })
  } catch (err) {
    console.error('System API error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
