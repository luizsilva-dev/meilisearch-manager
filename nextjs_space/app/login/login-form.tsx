'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, KeyRound, ShieldCheck, LogIn } from 'lucide-react'
import { toast } from 'sonner'

export function LoginForm() {
  const router = useRouter()
  const [key, setKey] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!key.trim()) {
      toast.error('Informe a Master Key')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterKey: key }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data?.error || 'Falha ao autenticar')
        return
      }
      toast.success('Autenticado com sucesso')
      router.replace('/')
    } catch (err) {
      toast.error('Erro ao conectar ao servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="masterKey" className="flex items-center gap-1.5">
          <KeyRound className="h-3.5 w-3.5" /> Master Key
        </Label>
        <div className="relative">
          <Input
            id="masterKey"
            type={show ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Cole aqui sua Master Key do Meilisearch"
            autoComplete="off"
            autoFocus
            disabled={loading}
            className="pr-10 font-mono text-sm"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={show ? 'Ocultar' : 'Mostrar'}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <ShieldCheck className="h-3 w-3" /> Sua chave é validada contra o Meilisearch e nunca é armazenada no navegador.
        </p>
      </div>
      <Button type="submit" className="w-full" loading={loading} disabled={loading}>
        <LogIn className="h-4 w-4 mr-1.5" /> Entrar
      </Button>
    </form>
  )
}
