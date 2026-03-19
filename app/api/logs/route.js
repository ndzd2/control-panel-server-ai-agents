import { NextResponse } from 'next/server'
import { streamLogs, getContainerLogs } from '@/lib/docker'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const containerName = searchParams.get('container') || 'main-bot'

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false

      const send = (data) => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        } catch {
          closed = true
        }
      }

      // Send heartbeat comment
      const heartbeatInterval = setInterval(() => {
        if (closed) {
          clearInterval(heartbeatInterval)
          return
        }
        try {
          controller.enqueue(encoder.encode(': heartbeat\n\n'))
        } catch {
          closed = true
          clearInterval(heartbeatInterval)
        }
      }, 15000)

      // Try to find the container by name
      let containerId = null
      try {
        const Dockerode = (await import('dockerode')).default
        const docker = new Dockerode({ socketPath: '/var/run/docker.sock' })
        const containers = await docker.listContainers({ all: false })
        const found = containers.find((c) =>
          c.Names.some((n) => n.replace(/^\//, '') === containerName)
        )
        if (found) containerId = found.Id
      } catch (err) {
        send(JSON.stringify({ error: 'Docker unavailable: ' + err.message }))
        clearInterval(heartbeatInterval)
        closed = true
        controller.close()
        return
      }

      if (!containerId) {
        send(JSON.stringify({ error: `Container '${containerName}' not found or not running` }))
        clearInterval(heartbeatInterval)
        closed = true
        controller.close()
        return
      }

      // Send abort signal handling
      const abortController = new AbortController()
      request.signal.addEventListener('abort', () => {
        abortController.abort()
        clearInterval(heartbeatInterval)
        closed = true
        try { controller.close() } catch {}
      })

      streamLogs(
        containerId,
        (line, err, ended) => {
          if (closed) return
          if (err) {
            send(JSON.stringify({ error: err.message }))
            closed = true
            clearInterval(heartbeatInterval)
            try { controller.close() } catch {}
            return
          }
          if (ended) {
            closed = true
            clearInterval(heartbeatInterval)
            try { controller.close() } catch {}
            return
          }
          if (line) {
            send(JSON.stringify({ line }))
          }
        },
        abortController.signal
      )
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
