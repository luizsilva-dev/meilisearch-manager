import { env, getMeilisearchUrl } from './env'

export type MeiliResponse<T> = {
  ok: true
  status: number
  data: T
} | {
  ok: false
  status: number
  error: string
  code?: string
}

/**
 * Server-side Meilisearch API client.
 * NEVER import this from client components.
 */
async function request<T = any>(
  path: string,
  options: {
    method?: string
    body?: any
    query?: Record<string, string | number | undefined>
    apiKey?: string // override (defaults to master key)
  } = {}
): Promise<MeiliResponse<T>> {
  const baseUrl = getMeilisearchUrl()
  const method = options.method || 'GET'
  const apiKey = options.apiKey ?? env.MEILISEARCH_MASTER_KEY

  let url = `${baseUrl}${path}`
  if (options.query) {
    const params = new URLSearchParams()
    for (const [k, v] of Object.entries(options.query)) {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v))
      }
    }
    const qs = params.toString()
    if (qs) url += `?${qs}`
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`

  let bodyStr: string | undefined
  if (options.body !== undefined) {
    bodyStr = typeof options.body === 'string' ? options.body : JSON.stringify(options.body)
    headers['Content-Type'] = 'application/json'
  }

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)
    const res = await fetch(url, {
      method,
      headers,
      body: bodyStr,
      cache: 'no-store',
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    const text = await res.text()
    let parsed: any = null
    if (text) {
      try { parsed = JSON.parse(text) } catch { parsed = text }
    }

    if (!res.ok) {
      const errMsg = (parsed && typeof parsed === 'object' && parsed.message) || `Meilisearch error (${res.status})`
      const code = (parsed && typeof parsed === 'object' && parsed.code) || undefined
      return { ok: false, status: res.status, error: String(errMsg), code }
    }

    return { ok: true, status: res.status, data: parsed as T }
  } catch (e: any) {
    const msg = e?.name === 'AbortError'
      ? 'Tempo de resposta esgotado ao conectar com o Meilisearch'
      : 'Não foi possível conectar ao Meilisearch'
    return { ok: false, status: 0, error: msg }
  }
}

export const meili = {
  request,

  // Health / stats
  health: () => request<{ status: string }>('/health'),
  version: () => request<{ pkgVersion: string; commitSha?: string; commitDate?: string }>('/version'),
  stats: () => request<{ databaseSize: number; usedDatabaseSize?: number; lastUpdate?: string; indexes: Record<string, any> }>('/stats'),

  // Verify a master/api key by hitting /keys (requires master key privileges)
  verifyMasterKey: async (key: string) => {
    const baseUrl = getMeilisearchUrl()
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)
      const res = await fetch(`${baseUrl}/keys?limit=1`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      return res.ok
    } catch {
      return false
    }
  },

  // Keys
  listKeys: (limit = 100, offset = 0) => request<{ results: any[]; limit: number; offset: number; total: number }>(
    '/keys', { query: { limit, offset } }
  ),
  getKey: (uid: string) => request<any>(`/keys/${encodeURIComponent(uid)}`),
  createKey: (body: any) => request<any>('/keys', { method: 'POST', body }),
  deleteKey: (uid: string) => request<any>(`/keys/${encodeURIComponent(uid)}`, { method: 'DELETE' }),

  // Indexes
  listIndexes: (limit = 100, offset = 0) => request<{ results: any[]; limit: number; offset: number; total: number }>(
    '/indexes', { query: { limit, offset } }
  ),
  getIndex: (uid: string) => request<any>(`/indexes/${encodeURIComponent(uid)}`),
  indexStats: (uid: string) => request<any>(`/indexes/${encodeURIComponent(uid)}/stats`),
  createIndex: (body: { uid: string; primaryKey?: string | null }) =>
    request<any>('/indexes', { method: 'POST', body }),
  deleteIndex: (uid: string) => request<any>(`/indexes/${encodeURIComponent(uid)}`, { method: 'DELETE' }),

  // Documents
  listDocuments: (uid: string, limit = 20, offset = 0) =>
    request<{ results: any[]; limit: number; offset: number; total: number }>(
      `/indexes/${encodeURIComponent(uid)}/documents`,
      { query: { limit, offset } }
    ),
  addDocuments: (uid: string, documents: any[] | any, primaryKey?: string) =>
    request<any>(
      `/indexes/${encodeURIComponent(uid)}/documents${primaryKey ? `?primaryKey=${encodeURIComponent(primaryKey)}` : ''}`,
      { method: 'POST', body: Array.isArray(documents) ? documents : [documents] }
    ),
  deleteDocument: (uid: string, documentId: string | number) =>
    request<any>(`/indexes/${encodeURIComponent(uid)}/documents/${encodeURIComponent(String(documentId))}`, { method: 'DELETE' }),

  // Search
  search: (uid: string, body: any) =>
    request<any>(`/indexes/${encodeURIComponent(uid)}/search`, { method: 'POST', body }),

  // Tasks
  getTask: (taskUid: number | string) => request<any>(`/tasks/${encodeURIComponent(String(taskUid))}`),
}
