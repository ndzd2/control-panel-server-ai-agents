import { NextResponse } from 'next/server'
import { restartContainer } from '@/lib/docker'

export async function POST(request, { params }) {
  try {
    const { id } = params
    await restartContainer(id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Docker restart error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
