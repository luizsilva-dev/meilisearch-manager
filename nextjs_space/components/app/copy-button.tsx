'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CopyButton({ value, label = 'Copiar', className, size = 'xs' as const }: {
  value: string
  label?: string
  className?: string
  size?: 'xs' | 'sm'
}) {
  const [copied, setCopied] = useState(false)
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }
  return (
    <Button size={size} variant="outline" onClick={onCopy} className={cn('gap-1.5', className)}>
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copiado!' : label}
    </Button>
  )
}
