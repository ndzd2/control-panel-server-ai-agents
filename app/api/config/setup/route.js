import { NextResponse } from 'next/server'
import { readSetup } from '@/lib/data'

export async function GET() {
  try {
    const content = readSetup()
    return NextResponse.json({ content })
  } catch (err) {
    console.error('Setup GET error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
