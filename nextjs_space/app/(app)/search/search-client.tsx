'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Zap, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function SearchClient() {
  const params = useSearchParams()
  const preselect = params?.get('index') || ''

  const { data: idxData } = useSWR('/api/indexes?limit=500', fetcher)
  const indexes: any[] = idxData?.results ?? []

  const [selectedUid, setSelectedUid] = useState<string>(preselect)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('')
  const [limit, setLimit] = useState(20)
  const [results, setResults] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedUid && indexes.length) setSelectedUid(indexes[0].uid)
  }, [indexes, selectedUid])

  const run = async () => {
    if (!selectedUid) { toast.error('Selecione um índice'); return }
    setLoading(true); setErr(null)
    try {
      const body: any = { q, limit, offset: 0 }
      if (filter.trim()) body.filter = filter.trim()
      if (sort.trim()) body.sort = sort.split(',').map((s) => s.trim()).filter(Boolean)
      const res = await fetch(`/api/indexes/${encodeURIComponent(selectedUid)}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) { setErr(j?.error || 'Falha na busca'); setResults(null); return }
      setResults(j)
    } catch (e: any) {
      setErr('Erro ao executar busca')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-1.5">
            <Label>Índice</Label>
            <Select value={selectedUid} onValueChange={setSelectedUid}>
              <SelectTrigger><SelectValue placeholder="Selecione um índice" /></SelectTrigger>
              <SelectContent>
                {indexes.map((i) => (
                  <SelectItem key={i.uid} value={i.uid}>{i.uid}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="q">Query</Label>
            <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite termo(s)..." />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="filter">Filtro (opcional)</Label>
            <Textarea id="filter" value={filter} onChange={(e) => setFilter(e.target.value)} rows={3} placeholder='ex: genre = "rock" AND year > 2000' className="font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sort">Ordenação (separado por vírgula)</Label>
            <Input id="sort" value={sort} onChange={(e) => setSort(e.target.value)} placeholder="price:asc, year:desc" className="font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="limit">Limite de resultados</Label>
            <Input id="limit" type="number" min={1} max={100} value={limit} onChange={(e) => setLimit(Math.min(100, Math.max(1, Number(e.target.value) || 20)))} />
          </div>
          <Button onClick={run} loading={loading} disabled={loading || !selectedUid} className="w-full">
            <Search className="h-4 w-4 mr-1.5" /> Buscar
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {err && (
          <Card><CardContent className="p-4 flex items-start gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 mt-0.5" /> {err}
          </CardContent></Card>
        )}
        {results && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4 text-sm flex-wrap">
                <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-amber-500" /> <strong>{results.processingTimeMs}ms</strong></span>
                <span className="text-muted-foreground">{(results.estimatedTotalHits ?? results.totalHits ?? results.hits?.length ?? 0).toLocaleString('pt-BR')} resultados estimados</span>
              </div>
            </CardContent>
          </Card>
        )}
        {results?.hits?.length ? (
          <div className="space-y-2">
            {results.hits.map((hit: any, i: number) => (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <CardContent className="p-3">
                  <pre className="text-xs font-mono bg-muted/50 rounded p-2 overflow-x-auto max-h-64">
                    {JSON.stringify(hit, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : results ? (
          <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhum resultado encontrado.</CardContent></Card>
        ) : (
          <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Configure os parâmetros à esquerda e clique em Buscar.</CardContent></Card>
        )}
      </div>
    </div>
  )
}
