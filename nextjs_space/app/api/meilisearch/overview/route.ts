import { withApi, jsonOk } from '@/lib/api-utils'
import { meili } from '@/lib/meilisearch'

export const dynamic = 'force-dynamic'

export const GET = withApi(async () => {
  const [health, stats, version] = await Promise.all([
    meili.health(),
    meili.stats(),
    meili.version(),
  ])
  return jsonOk({
    health: health.ok ? health.data : { status: 'unknown', error: (health as any).error },
    stats: stats.ok ? stats.data : null,
    version: version.ok ? version.data : null,
  })
}, { rateLimit: { limit: 60, windowMs: 60_000 } })
