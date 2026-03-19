import { NextResponse } from 'next/server'
import { readAgents, readConfigRaw } from '@/lib/data'

function modelToString(model) {
  if (!model) return null
  if (typeof model === 'string') return model
  if (typeof model === 'object') return model.primary || null
  return null
}

export async function GET() {
  try {
    const agents = readAgents()
    const config = readConfigRaw()

    // openclaw.json: agents.list is an array, agents.defaults has shared config
    const agentList = config?.agents?.list || []
    const defaults = config?.agents?.defaults || {}
    const defaultModel = modelToString(defaults?.model) || 'deepseek-chat'

    // Build a map from agent id to config entry
    const configMap = {}
    for (const a of agentList) {
      if (a.id) configMap[a.id] = a
    }

    const merged = agents.map((agent) => {
      const cfg = configMap[agent.id] || {}
      return {
        ...agent,
        name: cfg.name || agent.id,
        model: modelToString(cfg.model || defaults.model) || defaultModel,
        enabled: cfg.enabled !== false,
      }
    })

    // Add agents from config not yet in filesystem
    for (const cfg of agentList) {
      if (!merged.find((a) => a.id === cfg.id)) {
        merged.push({
          id: cfg.id,
          name: cfg.name || cfg.id,
          model: modelToString(cfg.model || defaults.model) || defaultModel,
          enabled: cfg.enabled !== false,
          lastActivity: null,
          sessionCount: 0,
          sessionId: null,
        })
      }
    }

    return NextResponse.json(merged)
  } catch (err) {
    console.error('Agents API error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
