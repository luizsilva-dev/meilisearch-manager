import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { meili } from '@/lib/meilisearch'
import { env } from '@/lib/env'
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS, signSession } from '@/lib/session'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  masterKey: z.string().min(1, 'Master Key obrigatória').max(512, 'Master Key muito longa'),
})

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const rl = rateLimit(`login:${ip}`, { limit: 8, windowMs: 60_000 })
  if (!rl.ok) {
    return NextResponse.json({ error: 'Muitas tentativas. Aguarde um momento.' }, { status: 429 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Requisição inválida' }, { status: 400 })
  }

  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
  }

  const { masterKey } = parsed.data

  // Constant-ish time comparison
  const configured = env.MEILISEARCH_MASTER_KEY || ''
  if (!configured) {
    return NextResponse.json(
      { error: 'MEILISEARCH_MASTER_KEY não configurada no servidor' },
      { status: 500 }
    )
  }
  const matchLocal = safeEqual(masterKey, configured)

  // Regardless, also verify the provided key actually works against Meilisearch.
  const verifiedRemote = await meili.verifyMasterKey(masterKey)

  if (!matchLocal || !verifiedRemote) {
    return NextResponse.json(
      { error: 'Master Key inválida' },
      { status: 401 }
    )
  }

  const token = signSession()
  cookies().set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS)

  return NextResponse.json({ ok: true })
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}
