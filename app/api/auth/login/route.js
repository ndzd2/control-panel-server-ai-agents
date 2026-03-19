import { NextResponse } from 'next/server'
import { signToken, COOKIE_NAME } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(request) {
  try {
    const { username, password } = await request.json()

    const adminUser = process.env.ADMIN_USER || 'admin'
    const adminPassword = process.env.ADMIN_PASSWORD || 'changeme'

    if (!username || !password) {
      return NextResponse.json({ error: 'Brakujące dane logowania' }, { status: 400 })
    }

    if (username !== adminUser) {
      return NextResponse.json({ error: 'Nieprawidłowe dane logowania' }, { status: 401 })
    }

    // Support both plain text and bcrypt hash passwords
    let passwordMatch = false
    if (adminPassword.startsWith('$2')) {
      passwordMatch = await bcrypt.compare(password, adminPassword)
    } else {
      passwordMatch = password === adminPassword
    }

    if (!passwordMatch) {
      return NextResponse.json({ error: 'Nieprawidłowe dane logowania' }, { status: 401 })
    }

    const token = await signToken({ username, role: 'admin' })

    const response = NextResponse.json({ ok: true })
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: false, // HTTP — panel dziala lokalnie bez SSL
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 dni
      path: '/',
    })

    return response
  } catch (err) {
    console.error('Login error:', err)
    return NextResponse.json({ error: 'Błąd serwera' }, { status: 500 })
  }
}
