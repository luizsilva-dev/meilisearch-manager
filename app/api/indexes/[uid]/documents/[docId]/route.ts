import { withApi, jsonOk, jsonError, sanitizeIndexUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const DELETE = withApi(async (_req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const docId = typeof ctx?.params?.docId === 'string' ? ctx.params.docId : ''
  if (!docId || docId.length > 511) return jsonError(400, 'ID de documento inválido')
  if (!/^[A-Za-z0-9_-]+$/.test(docId)) return jsonError(400, 'ID de documento inválido')
  const r = await meili.deleteDocument(uid, docId)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk({ ok: true, task: r.data })
}, { rateLimit: { limit: 30, windowMs: 60_000 } })
