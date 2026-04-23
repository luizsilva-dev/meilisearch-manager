import { withApi, jsonOk, jsonError, sanitizeIndexUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async (_req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const [info, stats] = await Promise.all([meili.getIndex(uid), meili.indexStats(uid)])
  if (!info.ok) return jsonError(info.status || 500, info.error)
  return jsonOk({ index: info.data, stats: stats.ok ? stats.data : null })
}, { rateLimit: { limit: 60, windowMs: 60_000 } })

export const DELETE = withApi(async (_req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const r = await meili.deleteIndex(uid)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk({ ok: true, task: r.data })
}, { rateLimit: { limit: 20, windowMs: 60_000 } })
