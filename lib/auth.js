import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'

const COOKIE_NAME = 'panel_session'
const TOKEN_EXPIRY = '24h'

function getSecret() {
  const raw = process.env.JWT_SECRET || 'fallback-secret-change-me-in-production'
  return new TextEncoder().encode(raw)
}

export async function signToken(payload) {
  const secret = getSecret()
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(secret)
  return token
}

export async function verifyToken(token) {
  const secret = getSecret()
  const { payload } = await jwtVerify(token, secret)
  return payload
}

export async function hashPassword(plain) {
  return bcrypt.hash(plain, 12)
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

export { COOKIE_NAME }
