import { NextResponse } from 'next/server'
import { readJobs, writeJobs } from '@/lib/data'

export async function PATCH(request, { params }) {
  try {
    const { id } = params
    const updates = await request.json()
    const jobs = readJobs()

    const idx = jobs.findIndex((j) => String(j.id) === String(id) || j.name === id)
    if (idx === -1) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    jobs[idx] = { ...jobs[idx], ...updates }
    writeJobs(jobs)

    return NextResponse.json({ ok: true, job: jobs[idx] })
  } catch (err) {
    console.error('Cron PATCH error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
