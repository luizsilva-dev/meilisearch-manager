// In-memory token bucket rate limiter (per-IP).
// Note: persists only within the single Node process; suitable for self-hosted
// single-instance deployments on Laravel Forge.

type Bucket = { tokens: number; lastRefill: number }

const buckets = new Map<string, Bucket>()

export type RateLimitOptions = {
  limit: number // max tokens (e.g. 30)
  windowMs: number // refill window in ms (e.g. 60_000)
}

export function rateLimit(key: string, opts: RateLimitOptions): { ok: boolean; remaining: number; resetMs: number } {
  const now = Date.now()
  const { limit, windowMs } = opts
  let b = buckets.get(key)
  if (!b) {
    b = { tokens: limit, lastRefill: now }
    buckets.set(key, b)
  }
  // Refill linearly based on elapsed time
  const elapsed = now - b.lastRefill
  if (elapsed > 0) {
    const refill = (elapsed / windowMs) * limit
    b.tokens = Math.min(limit, b.tokens + refill)
    b.lastRefill = now
  }
  if (b.tokens >= 1) {
    b.tokens -= 1
    return { ok: true, remaining: Math.floor(b.tokens), resetMs: Math.ceil(((limit - b.tokens) / limit) * windowMs) }
  }
  const resetMs = Math.ceil(((1 - b.tokens) / limit) * windowMs)
  return { ok: false, remaining: 0, resetMs }
}

// Periodic cleanup every 5min — keeps memory bounded in long-running processes
if (typeof setInterval !== 'undefined' && !(global as any).__rlCleanup) {
  ;(global as any).__rlCleanup = setInterval(() => {
    const now = Date.now()
    for (const [k, v] of buckets.entries()) {
      if (now - v.lastRefill > 30 * 60 * 1000) buckets.delete(k)
    }
  }, 5 * 60 * 1000)
  ;(global as any).__rlCleanup?.unref?.()
}

export function getClientIp(req: Request): string {
  const h = req.headers
  return (
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  )
}
