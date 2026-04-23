import { withApi, jsonOk, jsonError, sanitizeKeyUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async (_req, ctx) => {
  const uid = sanitizeKeyUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const r = await meili.getKey(uid)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk(r.data)
}, { rateLimit: { limit: 60, windowMs: 60_000 } })

export const DELETE = withApi(async (_req, ctx) => {
  const uid = sanitizeKeyUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const r = await meili.deleteKey(uid)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk({ ok: true })
}, { rateLimit: { limit: 20, windowMs: 60_000 } })
