import { NextResponse } from 'next/server'
import { readJobs } from '@/lib/data'

export async function GET() {
  try {
    const jobs = readJobs()
    return NextResponse.json(Array.isArray(jobs) ? jobs : [])
  } catch (err) {
    console.error('Cron API error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
