import { z } from 'zod'
import { withApi, jsonOk, jsonError } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async (req) => {
  const url = new URL(req.url)
  const limit = Math.min(Number(url.searchParams.get('limit') || 100), 500)
  const offset = Math.max(Number(url.searchParams.get('offset') || 0), 0)
  const r = await meili.listKeys(limit, offset)
  if (!r.ok) return jsonError(r.status || 500, r.error)
  return jsonOk(r.data)
}, { rateLimit: { limit: 60, windowMs: 60_000 } })

const CreateSchema = z.object({
  name: z.string().trim().min(1).max(255).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  uid: z.string().trim().max(128).optional(),
  actions: z.array(z.string().trim().min(1).max(128)).min(1, 'Selecione ao menos uma permissão').max(64),
  indexes: z.array(z.string().trim().min(1).max(400)).min(1, 'Selecione ao menos um índice (ou *)').max(128),
  expiresAt: z.string().trim().nullable().optional(),
})

export const POST = withApi(async (req) => {
  let body: any
  try { body = await req.json() } catch { return jsonError(400, 'JSON inválido') }
  const parsed = CreateSchema.safeParse(body)
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues[0]?.message || 'Dados inválidos')
  }
  const payload: any = {
    name: parsed.data.name ?? null,
    description: parsed.data.description ?? null,
    actions: parsed.data.actions,
    indexes: parsed.data.indexes,
    expiresAt: parsed.data.expiresAt ? parsed.data.expiresAt : null,
  }
  if (parsed.data.uid) payload.uid = parsed.data.uid
  const r = await meili.createKey(payload)
  if (!r.ok) return jsonError(r.status || 500, r.error, r.code)
  return jsonOk(r.data, { status: 201 })
}, { rateLimit: { limit: 20, windowMs: 60_000 } })
