import { z } from 'zod'
import { withApi, jsonOk, jsonError, sanitizeIndexUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async (req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  const url = new URL(req.url)
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 20), 1), 200)
  const offset = Math.max(Number(url.searchParams.get('offset') || 0), 0)
  const r = await meili.listDocuments(uid, limit, offset)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk(r.data)
}, { rateLimit: { limit: 60, windowMs: 60_000 } })

const AddSchema = z.object({
  document: z.union([z.record(z.any()), z.array(z.record(z.any()))]),
  primaryKey: z.string().trim().min(1).max(255).optional(),
})

export const POST = withApi(async (req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  let body: any
  try { body = await req.json() } catch { return jsonError(400, 'JSON inválido') }
  const parsed = AddSchema.safeParse(body)
  if (!parsed.success) return jsonError(400, 'Documento inválido (deve ser um objeto JSON ou array)')
  const docs = Array.isArray(parsed.data.document) ? parsed.data.document : [parsed.data.document]
  // Hard limit payload size by count to avoid abuse
  if (docs.length > 10_000) return jsonError(400, 'Lote muito grande (máx 10000)')
  const r = await meili.addDocuments(uid, docs, parsed.data.primaryKey)
  if (!r.ok) return jsonError(r.status || 500, r.error, r.code)
  return jsonOk(r.data, { status: 202 })
}, { rateLimit: { limit: 30, windowMs: 60_000 } })
