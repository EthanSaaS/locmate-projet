import { motion } from 'motion/react'
import { useId, useMemo } from 'react'
import type { Building, Lot } from '../../data/types'
import { cn } from './primitives'
import { lotStatusMeta } from '../../lib/status'

export function Logo({ size = 26, className, tile = true }: { size?: number; className?: string; tile?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className}>
      <defs>
        <linearGradient id={`lb${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5B86FF" />
          <stop offset="1" stopColor="#1E43C8" />
        </linearGradient>
        <linearGradient id={`lf${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8EAAFF" />
          <stop offset="1" stopColor="#F2F5FF" />
        </linearGradient>
      </defs>
      {tile && <rect width="32" height="32" rx="8.5" fill="#0B1226" />}
      <path d="M7.5 13.2 L17.4 6.2 Q18.6 5.4 18.6 6.8 V25 Q18.6 26 17.6 26 H8.5 Q7.5 26 7.5 25 Z" fill={`url(#lb${id})`} />
      <path d="M13.6 16.1 Q13.6 15.3 14.3 14.8 L19.1 11.4 Q19.8 10.9 20.5 11.4 L25.3 14.8 Q26 15.3 26 16.1 V25 Q26 26 25 26 H14.6 Q13.6 26 13.6 25 Z" fill={`url(#lf${id})`} opacity="0.96" />
      <path d="M18.6 13.2 V26" stroke="#1E43C8" strokeOpacity="0.35" strokeWidth="0.8" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-semibold tracking-[-0.02em]', className)}>
      Loc<span className="text-accent">Mate</span>
    </span>
  )
}

// ── Plan d'appartement procédural (déterministe par lot) ──────────
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
interface Rect {
  x: number
  y: number
  w: number
  h: number
}
interface Wall {
  x1: number
  y1: number
  x2: number
  y2: number
}

export function FloorPlan({ seed, rooms, terrace, className, labels = true, animate = false }: { seed: number; rooms: number; terrace?: boolean; className?: string; labels?: boolean; animate?: boolean }) {
  const pid = useId()
  const plan = useMemo(() => {
    const r = rng(seed)
    const W = 240
    const H = 160
    const m = 14
    const outer: Rect = { x: m, y: m, w: W - m * 2, h: H - m * 2 - (terrace ? 22 : 0) }
    const target = Math.min(rooms + 2, 7)
    const cells: Rect[] = [outer]
    const walls: Wall[] = []
    while (cells.length < target) {
      cells.sort((a, b) => b.w * b.h - a.w * a.h)
      const c = cells.shift()!
      const ratio = 0.36 + r() * 0.28
      if (c.w >= c.h) {
        const w1 = Math.round(c.w * ratio)
        cells.push({ x: c.x, y: c.y, w: w1, h: c.h }, { x: c.x + w1, y: c.y, w: c.w - w1, h: c.h })
        walls.push({ x1: c.x + w1, y1: c.y, x2: c.x + w1, y2: c.y + c.h })
      } else {
        const h1 = Math.round(c.h * ratio)
        cells.push({ x: c.x, y: c.y, w: c.w, h: h1 }, { x: c.x, y: c.y + h1, w: c.w, h: c.h - h1 })
        walls.push({ x1: c.x, y1: c.y + h1, x2: c.x + c.w, y2: c.y + h1 })
      }
    }
    const sorted = [...cells].sort((a, b) => b.w * b.h - a.w * a.h)
    const names = new Map<Rect, string>()
    names.set(sorted[0], 'Séjour')
    names.set(sorted[sorted.length - 1], 'SdB')
    if (sorted.length > 2) names.set(sorted[sorted.length - 2], rooms <= 1 ? 'Entrée' : 'Cuisine')
    let ch = 1
    for (const c of sorted) if (!names.has(c)) names.set(c, rooms <= 1 ? 'Cuisine' : `Ch. ${ch++}`)
    // ouvertures de portes : une par cloison
    const doors = walls.map((w) => {
      const vertical = w.x1 === w.x2
      const len = vertical ? w.y2 - w.y1 : w.x2 - w.x1
      const at = 6 + r() * Math.max(0, len - 26)
      return { w, vertical, at, size: 13 }
    })
    // fenêtres sur la façade haute
    const windows = [0.12, 0.42, 0.72].map((p) => ({ x: outer.x + outer.w * (p + r() * 0.06), w: 18 + r() * 10 }))
    return { W, H, outer, cells, walls, names, doors, windows }
  }, [seed, rooms, terrace])

  const { W, H, outer } = plan
  const stroke = 'var(--ink-2)'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('h-auto w-full', className)}>
      <defs>
        <pattern id={pid} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink-4)" strokeWidth="0.6" />
        </pattern>
      </defs>
      {terrace && (
        <g>
          <rect x={outer.x + 10} y={outer.y + outer.h} width={outer.w - 20} height={20} fill={`url(#${pid})`} opacity="0.7" />
          <rect x={outer.x + 10} y={outer.y + outer.h} width={outer.w - 20} height={20} fill="none" stroke="var(--ink-4)" strokeWidth="0.8" />
          {labels && (
            <text x={outer.x + outer.w / 2} y={outer.y + outer.h + 13} textAnchor="middle" fontSize="7" className="fill-ink-3" letterSpacing="0.6">
              TERRASSE
            </text>
          )}
        </g>
      )}
      {plan.cells.map((c, i) => (
        <motion.rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={plan.names.get(c) === 'Séjour' ? 'var(--accent-soft)' : 'var(--surface-2)'} initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.06 }} />
      ))}
      {plan.walls.map((w, i) => {
        const d = plan.doors[i]
        if (d.vertical) {
          return (
            <g key={i}>
              <line x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y1 + d.at} stroke={stroke} strokeWidth="1.6" />
              <line x1={w.x1} y1={w.y1 + d.at + d.size} x2={w.x2} y2={w.y2} stroke={stroke} strokeWidth="1.6" />
              <path d={`M${w.x1},${w.y1 + d.at} A${d.size},${d.size} 0 0 1 ${w.x1 + d.size},${w.y1 + d.at + d.size}`} fill="none" stroke="var(--ink-4)" strokeWidth="0.6" />
            </g>
          )
        }
        return (
          <g key={i}>
            <line x1={w.x1} y1={w.y1} x2={w.x1 + d.at} y2={w.y2} stroke={stroke} strokeWidth="1.6" />
            <line x1={w.x1 + d.at + d.size} y1={w.y1} x2={w.x2} y2={w.y2} stroke={stroke} strokeWidth="1.6" />
            <path d={`M${w.x1 + d.at},${w.y1} A${d.size},${d.size} 0 0 0 ${w.x1 + d.at + d.size},${w.y1 + d.size}`} fill="none" stroke="var(--ink-4)" strokeWidth="0.6" />
          </g>
        )
      })}
      <rect x={outer.x} y={outer.y} width={outer.w} height={outer.h} fill="none" stroke="var(--ink)" strokeWidth="3" />
      {plan.windows.map((w, i) => (
        <g key={i}>
          <rect x={w.x} y={outer.y - 2} width={w.w} height={4} fill="var(--surface)" />
          <line x1={w.x} y1={outer.y - 1} x2={w.x + w.w} y2={outer.y - 1} stroke="var(--accent)" strokeWidth="0.8" />
          <line x1={w.x} y1={outer.y + 1} x2={w.x + w.w} y2={outer.y + 1} stroke="var(--accent)" strokeWidth="0.8" />
        </g>
      ))}
      {labels &&
        plan.cells.map((c, i) =>
          c.w > 26 && c.h > 18 ? (
            <text key={i} x={c.x + c.w / 2} y={c.y + c.h / 2 + 2.5} textAnchor="middle" fontSize="7.5" className="fill-ink-3" letterSpacing="0.2">
              {plan.names.get(c)}
            </text>
          ) : null,
        )}
    </svg>
  )
}

// ── Plan d'empilement (stacking plan) d'un immeuble ───────────────
export function StackingPlan({ building, lots, onSelect, activeId, compact }: { building: Building; lots: Lot[]; onSelect?: (l: Lot) => void; activeId?: string; compact?: boolean }) {
  const floors = Array.from({ length: building.floors }, (_, i) => building.floors - i)
  const cell = compact ? 'h-[18px]' : 'h-7'
  return (
    <div className="relative">
      {/* toit */}
      <div className="mx-auto mb-[3px] h-[6px] w-[86%] rounded-t-[3px] border border-b-0 border-line-strong bg-sunken" />
      <div className="space-y-[3px] rounded-[4px] border border-line-strong bg-surface-2 p-[3px]">
        {floors.map((f) => (
          <div key={f} className="flex items-center gap-[3px]">
            {!compact && <span className="num w-5 shrink-0 text-right text-[10px] text-ink-4">{f}</span>}
            {lots
              .filter((l) => l.floor === f)
              .sort((a, b) => a.number.localeCompare(b.number))
              .map((l) => {
                const meta = lotStatusMeta[l.status]
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onSelect?.(l)}
                    title={`${l.number} · ${l.type} · ${meta.label}`}
                    className={cn(
                      'group relative flex flex-1 items-center justify-between rounded-[3px] px-1.5 text-[10.5px] transition-all',
                      cell,
                      activeId === l.id ? 'ring-2 ring-ink ring-offset-1 ring-offset-surface' : 'hover:brightness-95',
                    )}
                    style={{ background: meta.fill, color: meta.ink, flexGrow: l.surface }}
                  >
                    {!compact && <span className="font-medium">{l.number}</span>}
                    {!compact && <span className="num opacity-70">{l.surface} m²</span>}
                  </button>
                )
              })}
          </div>
        ))}
      </div>
      <div className="mx-[-4px] h-[3px] rounded-full bg-line-strong" />
    </div>
  )
}
