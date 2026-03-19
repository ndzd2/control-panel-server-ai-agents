import { NextResponse } from 'next/server'
import { getContainers } from '@/lib/docker'

export async function GET() {
  try {
    const containers = await getContainers()
    return NextResponse.json(containers)
  } catch (err) {
    console.error('Docker API error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
