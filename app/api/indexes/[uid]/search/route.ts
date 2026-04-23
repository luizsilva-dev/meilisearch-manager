import { z } from 'zod'
import { withApi, jsonOk, jsonError, sanitizeIndexUid } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

const SearchSchema = z.object({
  q: z.string().max(1000).optional().default(''),
  limit: z.number().int().min(1).max(100).optional().default(20),
  offset: z.number().int().min(0).max(10000).optional().default(0),
  filter: z.string().max(1000).optional().nullable(),
  sort: z.array(z.string().max(200)).max(20).optional().nullable(),
  attributesToRetrieve: z.array(z.string().max(200)).max(64).optional().nullable(),
  attributesToHighlight: z.array(z.string().max(200)).max(64).optional().nullable(),
})

export const POST = withApi(async (req, ctx) => {
  const uid = sanitizeIndexUid(ctx?.params?.uid)
  if (!uid) return jsonError(400, 'UID inválido')
  let body: any
  try { body = await req.json() } catch { return jsonError(400, 'JSON inválido') }
  const parsed = SearchSchema.safeParse(body)
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message || 'Parâmetros inválidos')
  const payload: any = {
    q: parsed.data.q || '',
    limit: parsed.data.limit,
    offset: parsed.data.offset,
  }
  if (parsed.data.filter) payload.filter = parsed.data.filter
  if (parsed.data.sort && parsed.data.sort.length) payload.sort = parsed.data.sort
  if (parsed.data.attributesToRetrieve?.length) payload.attributesToRetrieve = parsed.data.attributesToRetrieve
  if (parsed.data.attributesToHighlight?.length) payload.attributesToHighlight = parsed.data.attributesToHighlight
  const r = await meili.search(uid, payload)
  if (!r.ok) return jsonError(r.status || 500, r.error, r.code)
  return jsonOk(r.data)
}, { rateLimit: { limit: 120, windowMs: 60_000 } })
