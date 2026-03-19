import { NextResponse } from 'next/server'
import { readSoul, writeSoul } from '@/lib/data'

export async function GET(request, { params }) {
  try {
    const { agent } = params
    const content = readSoul(agent)
    return NextResponse.json({ content })
  } catch (err) {
    console.error('Soul GET error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(request, { params }) {
  try {
    const { agent } = params
    const { content } = await request.json()
    writeSoul(agent, content)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Soul POST error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
