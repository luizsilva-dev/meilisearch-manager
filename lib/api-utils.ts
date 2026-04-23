import { NextResponse } from 'next/server'
import { getSession } from './session'
import { rateLimit, getClientIp } from './rate-limit'

export type ApiHandler = (req: Request, ctx: { params?: any }) => Promise<Response> | Response

export function jsonError(status: number, message: string, code?: string) {
  return NextResponse.json({ error: message, code }, { status })
}

export function jsonOk(data: any, init?: ResponseInit) {
  return NextResponse.json(data, init)
}

/**
 * Generic safety wrapper: auth check, rate limit, error handling with
 * sanitised responses so we never leak stack traces or internal info.
 */
export function withApi(
  handler: ApiHandler,
  opts: { requireAuth?: boolean; rateLimit?: { limit: number; windowMs: number } } = {}
): ApiHandler {
  const requireAuth = opts.requireAuth ?? true
  return async (req, ctx) => {
    try {
      // Rate limit
      if (opts.rateLimit) {
        const ip = getClientIp(req)
        const rl = rateLimit(`${ip}:${new URL(req.url).pathname}`, opts.rateLimit)
        if (!rl.ok) {
          return jsonError(429, 'Muitas requisições. Tente novamente em alguns instantes.')
        }
      }
      if (requireAuth) {
        const session = getSession()
        if (!session) {
          return jsonError(401, 'Sessão inválida ou expirada')
        }
      }
      return await handler(req, ctx)
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('[api-error]', e?.message || e)
      return jsonError(500, 'Erro interno do servidor')
    }
  }
}

export function sanitizeIndexUid(uid: unknown): string | null {
  if (typeof uid !== 'string') return null
  const trimmed = uid.trim()
  // Meilisearch allows: A-Za-z0-9-_, up to 400 chars
  if (!/^[A-Za-z0-9_-]{1,400}$/.test(trimmed)) return null
  return trimmed
}

export function sanitizeKeyUid(uid: unknown): string | null {
  if (typeof uid !== 'string') return null
  const trimmed = uid.trim()
  // UUID-ish or alnum
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(trimmed)) return null
  return trimmed
}
