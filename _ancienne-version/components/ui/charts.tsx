import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useId, useMemo, useState } from 'react'
import { cn } from './primitives'

// ── Nombre animé (mise à jour fluide des données financières) ─────
export function AnimatedNumber({ value, format, className, duration = 0.9 }: { value: number; format: (n: number) => string; className?: string; duration?: number }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => format(v))
  useEffect(() => {
    const c = animate(mv, value, { duration, ease: [0.16, 1, 0.3, 1] })
    return c.stop
  }, [value])
  return <motion.span className={cn('num', className)}>{text}</motion.span>
}

// ── Sparkline ─────────────────────────────────────────────────────
export function Sparkline({ data, width = 72, height = 22, color = 'var(--accent)', fill = true, className }: { data: number[]; width?: number; height?: number; color?: string; fill?: boolean; className?: string }) {
  const id = useId()
  const min = Math.min(...data)
  const max = Math.max(...data)
  const pts = data.map((d, i) => [(i / (data.length - 1)) * width, height - 2 - ((d - min) / (max - min || 1)) * (height - 4)])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  return (
    <svg width={width} height={height} className={className} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.18" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={`${line} L${width},${height} L0,${height} Z`} fill={`url(#${id})`} />}
      <motion.path d={line} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2" fill={color} />
    </svg>
  )
}

// ── Courbe d'encaissement cumulée (mois courant vs précédent) ─────
export function CollectionCurve({ current, previous, todayIndex, total, format, height = 168 }: { current: number[]; previous: number[]; todayIndex: number; total: number; format: (n: number) => string; height?: number }) {
  const id = useId()
  const W = 560
  const H = height
  const pad = { l: 4, r: 4, t: 12, b: 22 }
  const n = previous.length
  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / total) * (H - pad.t - pad.b)
  const path = (arr: number[]) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const cur = current.slice(0, todayIndex + 1)
  const [hover, setHover] = useState<number | null>(null)
  const hi = hover ?? todayIndex
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGElement).getBoundingClientRect()
          const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1))
          setHover(Math.max(0, Math.min(n - 1, i)))
        }}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={pad.l} x2={W - pad.r} y1={y(total * g)} y2={y(total * g)} stroke="var(--line)" strokeDasharray={g === 1 ? '0' : '2 4'} />
        ))}
        <path d={path(previous)} fill="none" stroke="var(--ink-4)" strokeWidth="1.3" strokeDasharray="3 3" />
        <motion.path d={`${path(cur)} L${x(cur.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
        <motion.path d={path(cur)} fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }} />
        <line x1={x(hi)} x2={x(hi)} y1={pad.t} y2={H - pad.b} stroke="var(--ink-3)" strokeOpacity="0.35" />
        {hi <= todayIndex && <circle cx={x(hi)} cy={y(current[hi])} r="3.5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.8" />}
        <circle cx={x(hi)} cy={y(previous[hi])} r="2.5" fill="var(--ink-4)" />
        {[1, 5, 10, 15, 20, 25, 31].filter((d) => d <= n).map((d) => (
          <text key={d} x={x(d - 1)} y={H - 6} textAnchor="middle" className="fill-ink-3" fontSize="10">
            {d}
          </text>
        ))}
      </svg>
      <div className="pointer-events-none absolute top-0 flex flex-col gap-0.5 rounded-md border border-line bg-surface/95 px-2 py-1.5 text-[11.5px] shadow-md backdrop-blur" style={{ left: `calc(${(x(hi) / W) * 100}% + ${hi > n * 0.6 ? -150 : 10}px)` }}>
        <span className="font-medium text-ink">Au {hi + 1} du mois</span>
        {hi <= todayIndex && (
          <span className="num flex items-center gap-1.5 text-ink-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Octobre · {format(current[hi])}
          </span>
        )}
        <span className="num flex items-center gap-1.5 text-ink-3">
          <span className="h-1.5 w-1.5 rounded-full bg-ink-4" /> Septembre · {format(previous[hi])}
        </span>
      </div>
    </div>
  )
}

// ── Barres mensuelles appelé / encaissé ───────────────────────────
export function MonthlyBars({ data, format, height = 150, highlightLast = true }: { data: { label: string; a: number; b: number }[]; format: (n: number) => string; height?: number; highlightLast?: boolean }) {
  const max = Math.max(...data.map((d) => Math.max(d.a, d.b))) * 1.08
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className="relative">
      <div className="flex items-end gap-[6px]" style={{ height }}>
        {data.map((d, i) => {
          const active = hover === i || (hover === null && highlightLast && i === data.length - 1)
          return (
            <div key={i} className="group relative flex h-full flex-1 cursor-default flex-col items-center justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <div className="relative flex h-full w-full items-end justify-center gap-[2px]">
                <motion.div className={cn('w-[42%] rounded-t-[3px]', active ? 'bg-line-strong' : 'bg-line')} initial={{ height: 0 }} animate={{ height: `${(d.a / max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.03, ease: [0.2, 0.8, 0.2, 1] }} />
                <motion.div className={cn('w-[42%] rounded-t-[3px]', active ? 'bg-accent' : 'bg-accent/55')} initial={{ height: 0 }} animate={{ height: `${(d.b / max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.03 + 0.05, ease: [0.2, 0.8, 0.2, 1] }} />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-1.5 flex gap-[6px]">
        {data.map((d, i) => (
          <div key={i} className={cn('flex-1 text-center text-[10.5px]', hover === i ? 'text-ink' : 'text-ink-3')}>
            {d.label}
          </div>
        ))}
      </div>
      {hover !== null && (
        <div className="pointer-events-none absolute -top-2 z-10 rounded-md border border-line bg-surface px-2 py-1.5 text-[11.5px] shadow-md" style={{ left: `${((hover + 0.5) / data.length) * 100}%`, transform: `translateX(${hover > data.length / 2 ? '-105%' : '5%'})` }}>
          <div className="font-medium">{data[hover].label}</div>
          <div className="num text-ink-3">Appelé · {format(data[hover].a)}</div>
          <div className="num text-accent">Encaissé · {format(data[hover].b)}</div>
        </div>
      )}
    </div>
  )
}

// ── Barre empilée horizontale ─────────────────────────────────────
export function StackBar({ segments, height = 8, className }: { segments: { value: number; color: string; label?: string }[]; height?: number; className?: string }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  return (
    <div className={cn('flex w-full gap-[2px] overflow-hidden rounded-full', className)} style={{ height }}>
      {segments.map((s, i) => (
        <motion.div
          key={i}
          title={s.label}
          className="h-full first:rounded-l-full last:rounded-r-full"
          style={{ background: s.color }}
          initial={{ width: 0 }}
          animate={{ width: `${(s.value / total) * 100}%` }}
          transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
        />
      ))}
    </div>
  )
}

// ── Anneau ────────────────────────────────────────────────────────
export function Ring({ value, size = 44, stroke = 4, color = 'var(--accent)', children }: { value: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value) }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

// ── Cascade (waterfall) du reversement ────────────────────────────
export function Waterfall({ steps, format, height = 180 }: { steps: { label: string; value: number; kind: 'start' | 'minus' | 'plus' | 'total' }[]; format: (n: number) => string; height?: number }) {
  const computed = useMemo(() => {
    let run = 0
    return steps.map((s) => {
      if (s.kind === 'start') {
        run = s.value
        return { ...s, from: 0, to: s.value }
      }
      if (s.kind === 'total') return { ...s, from: 0, to: s.value }
      const from = run
      run = s.kind === 'minus' ? run - Math.abs(s.value) : run + Math.abs(s.value)
      return { ...s, from, to: run }
    })
  }, [steps])
  const max = Math.max(...computed.map((c) => Math.max(c.from, c.to))) || 1
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {computed.map((c, i) => {
        const lo = Math.min(c.from, c.to)
        const hi = Math.max(c.from, c.to)
        const color = c.kind === 'minus' ? 'var(--danger)' : c.kind === 'plus' ? 'var(--ok)' : c.kind === 'total' ? 'var(--accent)' : 'var(--ink-3)'
        return (
          <div key={i} className="flex h-full min-w-0 flex-1 flex-col">
            <div className="relative flex-1">
              <motion.div
                className="absolute inset-x-0 rounded-[3px]"
                style={{ background: color, opacity: c.kind === 'start' ? 0.35 : c.kind === 'total' ? 1 : 0.75, bottom: `${(lo / max) * 100}%` }}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(((hi - lo) / max) * 100, 0.8)}%` }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
              />
              <motion.div className="num absolute inset-x-0 text-center text-[10.5px] font-medium whitespace-nowrap text-ink-2" style={{ bottom: `calc(${(hi / max) * 100}% + 4px)` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.12 }}>
                {c.kind === 'minus' ? '−' : c.kind === 'plus' ? '+' : ''}
                {format(Math.abs(c.value))}
              </motion.div>
            </div>
            <div className="mt-2 truncate text-center text-[10.5px] text-ink-3">{c.label}</div>
          </div>
        )
      })}
    </div>
  )
}
