'use client'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'primary',
  isNumeric = true,
}: {
  icon: LucideIcon
  label: string
  value: number | string
  hint?: string
  accent?: 'primary' | 'emerald' | 'amber' | 'rose' | 'sky'
  isNumeric?: boolean
}) {
  const accentClasses: Record<string, string> = {
    primary: 'text-primary bg-primary/10',
    emerald: 'text-emerald-500 bg-emerald-500/10',
    amber: 'text-amber-500 bg-amber-500/10',
    rose: 'text-rose-500 bg-rose-500/10',
    sky: 'text-sky-500 bg-sky-500/10',
  }
  const [display, setDisplay] = useState<number | string>(isNumeric ? 0 : value)

  useEffect(() => {
    if (!isNumeric) {
      setDisplay(value)
      return
    }
    const target = typeof value === 'number' ? value : Number(value) || 0
    let start = 0
    const duration = 800
    const startTs = performance.now()
    let raf = 0
    const tick = (ts: number) => {
      const progress = Math.min((ts - startTs) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + (target - start) * eased))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, isNumeric])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
              <p className="font-display text-3xl font-semibold tracking-tight">{display}</p>
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-md', accentClasses[accent])}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
