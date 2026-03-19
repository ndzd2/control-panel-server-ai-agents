import { NextResponse } from 'next/server'
import { readAgents, readConfigRaw, readLastMessages } from '@/lib/data'

export async function GET(request, { params }) {
  try {
    const { id } = params
    const config = readConfigRaw()
    const agents = readAgents()

    const agent = agents.find((a) => a.id === id) || { id }
    const cfgAgent = (config.agents || {})[id] || {}

    const messages = readLastMessages(id, 10)

    return NextResponse.json({
      id,
      name: cfgAgent.name || id,
      model: cfgAgent.model || cfgAgent.llm?.model || null,
      enabled: cfgAgent.enabled !== false,
      description: cfgAgent.description || null,
      role: cfgAgent.role || null,
      lastActivity: agent.lastActivity,
      sessionCount: agent.sessionCount,
      sessionId: agent.sessionId,
      messages,
    })
  } catch (err) {
    console.error('Agent detail error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
