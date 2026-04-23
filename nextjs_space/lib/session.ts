import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import { env } from './env'

export const SESSION_COOKIE = 'meili_mgr_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8 // 8h

export type SessionData = {
  authenticated: true
  // we do NOT persist the master key itself in the cookie
  iat: number
  exp: number
}

export function signSession(): string {
  const payload = { authenticated: true as const }
  return jwt.sign(payload, env.SESSION_SECRET, {
    algorithm: 'HS256',
    expiresIn: SESSION_TTL_SECONDS,
  })
}

export function verifySessionToken(token: string | undefined | null): SessionData | null {
  if (!token) return null
  try {
    const decoded = jwt.verify(token, env.SESSION_SECRET, { algorithms: ['HS256'] }) as any
    if (decoded && decoded.authenticated === true) {
      return decoded as SessionData
    }
    return null
  } catch {
    return null
  }
}

export function getSession(): SessionData | null {
  try {
    const store = cookies()
    const token = store.get(SESSION_COOKIE)?.value
    return verifySessionToken(token)
  } catch {
    return null
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  secure: process.env.NODE_ENV === 'production',
  maxAge: SESSION_TTL_SECONDS,
}
