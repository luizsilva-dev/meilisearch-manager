import { z } from 'zod'
import { withApi, jsonOk, jsonError, sanitizeIndexUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async (req) => {
  const url = new URL(req.url)
  const limit = Math.min(Number(url.searchParams.get('limit') || 100), 500)
  const offset = Math.max(Number(url.searchParams.get('offset') || 0), 0)
  const r = await meili.listIndexes(limit, offset)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk(r.data)
}, { rateLimit: { limit: 60, windowMs: 60_000 } })

const CreateSchema = z.object({
  uid: z.string().trim().min(1).max(400),
  primaryKey: z.string().trim().min(1).max(255).nullable().optional(),
})

export const POST = withApi(async (req) => {
  let body: any
  try { body = await req.json() } catch { return jsonError(400, 'JSON inválido') }
  const parsed = CreateSchema.safeParse(body)
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues[0]?.message || 'Dados inválidos')
  }
  const uid = sanitizeIndexUid(parsed.data.uid)
  if (!uid) return jsonError(400, 'UID do índice inválido (use A-Z, a-z, 0-9, _ ou -)')
  const r = await meili.createIndex({ uid, primaryKey: parsed.data.primaryKey || null })
  if (!r.ok) return jsonError(r.status || 500, r.error, r.code)
  return jsonOk(r.data, { status: 201 })
}, { rateLimit: { limit: 20, windowMs: 60_000 } })
