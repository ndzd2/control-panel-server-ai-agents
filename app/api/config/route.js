import { NextResponse } from 'next/server'
import { readConfig, writeConfig } from '@/lib/data'

export async function GET() {
  try {
    const config = readConfig()
    return NextResponse.json(config)
  } catch (err) {
    console.error('Config GET error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    writeConfig(body)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Config POST error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
