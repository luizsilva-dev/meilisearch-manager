// Server-side only environment access
export const env = {
  MEILISEARCH_HOST: process.env.MEILISEARCH_HOST || '127.0.0.1',
  MEILISEARCH_PORT: process.env.MEILISEARCH_PORT || '7700',
  MEILISEARCH_MASTER_KEY: process.env.MEILISEARCH_MASTER_KEY || '',
  SESSION_SECRET: process.env.SESSION_SECRET || 'change-me-in-production-please',
}

export function getMeilisearchUrl(): string {
  const host = env.MEILISEARCH_HOST
  const port = env.MEILISEARCH_PORT
  // Allow full URLs in host field
  if (host.startsWith('http://') || host.startsWith('https://')) {
    return host.replace(/\/$/, '')
  }
  return `http://${host}:${port}`
}
