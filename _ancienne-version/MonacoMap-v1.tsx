import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import type { Building } from '../data/types'
import { cn } from './kit'

/** Position des immeubles sur le plan stylisé (viewBox 1200 × 720). */
export const POS: Record<string, { x: number; y: number }> = {
  'b-aurore': { x: 250, y: 300 },
  'b-port': { x: 300, y: 520 },
  'b-charles': { x: 430, y: 235 },
  'b-mirabel': { x: 575, y: 330 },
  'b-helios': { x: 765, y: 250 },
  'b-cap': { x: 990, y: 190 },
}

export interface Marker {
  value: string
  tone: 'brand' | 'ok' | 'warn' | 'crit' | 'neutral'
  pulse?: boolean
}

const toneColor = { brand: '#1f6bff', ok: '#12a067', warn: '#f59e0b', crit: '#ef4444', neutral: '#94a3b8' }

/**
 * Plan stylisé de la Principauté : côte, Rocher, port Hercule, Fontvieille,
 * quartiers. Volontairement graphique, pas cartographique.
 */
export function MonacoMap({ buildings, selected, onSelect, marker, dim }: { buildings: Building[]; selected: string | null; onSelect: (id: string | null) => void; marker: (b: Building) => Marker | null; dim?: boolean }) {
  const sel = selected ? POS[selected] : null
  // Vue d'ensemble décalée à droite pour laisser la place au panneau « Aujourd'hui »
  const vw = sel ? 1080 : 1500
  const vh = sel ? 648 : 900
  const vx = sel ? sel.x - vw * 0.33 : -330
  const vy = sel ? sel.y - vh * 0.56 : -110
  return (
    <motion.svg
      viewBox="-330 -110 1500 900"
      animate={{ viewBox: `${vx} ${vy} ${vw} ${vh}` }}
      transition={{ type: 'spring', stiffness: 60, damping: 18 }}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      onClick={() => onSelect(null)}
    >
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2e9bff" />
          <stop offset="0.55" stopColor="#1f6bff" />
          <stop offset="1" stopColor="#0a4fe0" />
        </linearGradient>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eef4ff" />
        </linearGradient>
        <linearGradient id="glassL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b9bff" />
          <stop offset="1" stopColor="#0a4fe0" />
        </linearGradient>
        <linearGradient id="glassR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c7dcff" />
          <stop offset="1" stopColor="#6aa2ff" />
        </linearGradient>
        <linearGradient id="glassT" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dce9ff" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#0a4fe0" floodOpacity="0.18" />
        </filter>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Mer */}
      <rect x="-400" y="-300" width="2000" height="1400" fill="url(#sea)" />
      {Array.from({ length: 9 }).map((_, i) => (
        <motion.path
          key={i}
          d={`M${-100 + i * 40} ${470 + i * 34} Q ${300 + i * 30} ${440 + i * 34} ${700 + i * 20} ${480 + i * 34} T ${1400} ${470 + i * 34}`}
          stroke="#ffffff"
          strokeOpacity={0.1}
          strokeWidth="1.2"
          fill="none"
          animate={{ x: [0, 30, 0] }}
          transition={{ duration: 9 + i, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <g>
        {/* Terre : la Principauté, adossée à la montagne */}
        <g filter="url(#soft)">
          <path
            d="M-60 -60 L1260 -60 L1260 120 C 1150 140 1080 175 1030 250 C 990 300 930 300 880 320 C 820 345 760 350 700 360 C 660 368 650 400 660 430 L 690 470 C 700 490 680 505 655 500 L 610 488 C 590 520 560 530 520 520 C 495 545 470 560 440 550 C 420 545 405 525 395 505 C 380 520 360 560 345 590 C 330 620 290 640 240 630 L 160 610 C 130 600 110 570 120 540 C 90 520 40 520 -60 530 Z"
            fill="url(#land)"
          />
        </g>
        {/* Montagne en arrière-plan */}
        <path d="M-60 -60 L1260 -60 L1260 60 C 1000 110 820 70 640 110 C 460 150 300 100 120 150 C -10 180 -60 160 -60 160 Z" fill="#dce9ff" opacity="0.7" />
        {/* Port Hercule */}
        <path d="M560 430 C 600 420 640 425 655 445 L 668 480 C 640 478 610 476 585 470 Z" fill="#7fb5ff" opacity="0.55" />
        <path d="M585 470 L 668 480" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        {/* Rocher */}
        <ellipse cx="455" cy="500" rx="58" ry="26" fill="#ffffff" opacity="0.9" />
        {/* Routes douces */}
        <path d="M120 470 C 300 420 420 300 600 300 C 780 300 900 220 1180 160" stroke="#c9dcfa" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
        <path d="M200 260 C 340 260 420 200 560 200 C 700 200 820 170 1000 120" stroke="#dbe8fd" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Noms des quartiers */}
        {[
          ['FONTVIEILLE', 220, 585],
          ['MONACO-VILLE', 418, 538],
          ['JARDIN EXOTIQUE', 170, 245],
          ['MONEGHETTI', 380, 185],
          ['LA CONDAMINE', 540, 400],
          ['MONTE-CARLO', 720, 330],
          ['LARVOTTO', 960, 275],
        ].map(([t, x, y]) => (
          <text key={t as string} x={x as number} y={y as number} fontSize="11" fontWeight="700" letterSpacing="2.4" fill="#8aa6d6">
            {t}
          </text>
        ))}
        <text x="760" y="610" fontSize="13" fontWeight="600" letterSpacing="6" fill="#ffffff" opacity="0.55">
          MER MÉDITERRANÉE
        </text>

        {/* Immeubles */}
        {buildings
          .slice()
          .sort((a, b) => POS[a.id].y - POS[b.id].y)
          .map((b, i) => (
            <Tower key={b.id} b={b} i={i} active={selected === b.id} faded={!!selected && selected !== b.id} dim={dim} marker={marker(b)} onClick={() => onSelect(b.id)} />
          ))}
      </g>
    </motion.svg>
  )
}

function Tower({ b, i, active, faded, marker, onClick, dim }: { b: Building; i: number; active: boolean; faded: boolean; marker: Marker | null; onClick: () => void; dim?: boolean }) {
  const { x, y } = POS[b.id]
  const h = 30 + b.floors * 9
  const w = 26 + b.perFloor * 7
  const d = 16
  return (
    <motion.g
      style={{ cursor: 'pointer' }}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: faded ? 0.35 : dim ? 0.8 : 1, y: 0 }}
      transition={{ delay: 0.15 + i * 0.08, duration: 0.6 }}
      whileHover={{ y: -6 }}
    >
      {/* halo au sol */}
      <ellipse cx={x} cy={y + 6} rx={w + 22} ry={12} fill="url(#halo)" />
      {marker && marker.pulse && (
        <motion.ellipse cx={x} cy={y + 4} rx={w} ry={10} fill="none" stroke={toneColor[marker.tone]} strokeWidth="2" initial={{ scale: 0.6, opacity: 0.8 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 2, repeat: Infinity }} />
      )}
      {/* volume en verre (isométrie simple) */}
      <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} style={{ originX: 0.5, originY: 1 }}>
        <polygon points={`${x - w / 2},${y} ${x - w / 2},${y - h} ${x},${y - h + d / 2} ${x},${y + d / 2}`} fill="url(#glassL)" />
        <polygon points={`${x},${y + d / 2} ${x},${y - h + d / 2} ${x + w / 2},${y - h} ${x + w / 2},${y}`} fill="url(#glassR)" />
        <polygon points={`${x - w / 2},${y - h} ${x},${y - h - d / 2} ${x + w / 2},${y - h} ${x},${y - h + d / 2}`} fill="url(#glassT)" />
        {Array.from({ length: Math.min(b.floors, 10) }).map((_, f) => (
          <line key={f} x1={x + 3} y1={y - 10 - f * ((h - 16) / Math.min(b.floors, 10)) + d / 2 - 4} x2={x + w / 2 - 3} y2={y - 10 - f * ((h - 16) / Math.min(b.floors, 10)) - 4} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" />
        ))}
        <polygon points={`${x - w / 2 + 3},${y - 4} ${x - w / 2 + 3},${y - h + 4} ${x - w / 2 + 8},${y - h + 6.5} ${x - w / 2 + 8},${y - 1.5}`} fill="#ffffff" opacity="0.28" />
        <line x1={x} y1={y + d / 2} x2={x} y2={y - h + d / 2} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.2" />
        {active && <polygon points={`${x - w / 2},${y - h} ${x},${y - h - d / 2} ${x + w / 2},${y - h} ${x},${y - h + d / 2}`} fill="none" stroke="#ffffff" strokeWidth="2.5" />}
      </motion.g>
      {/* étiquette */}
      <g transform={`translate(${x}, ${y - h - 28})`}>
        <foreignObject x={-90} y={-30} width={180} height={44} style={{ overflow: 'visible' }}>
          <div className="flex justify-center">
            <div className={cn('flex items-center gap-2 rounded-full px-3 py-1.5 whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(10,79,224,0.5)] transition-all', active ? 'bg-navy text-white' : 'bg-white/95 text-ink')}>
              <span className="text-[11.5px] font-bold">{b.name}</span>
              {marker && (
                <span className="flex items-center gap-1 rounded-full px-1.5 text-[11px] font-bold" style={{ background: active ? 'rgba(255,255,255,0.15)' : `${toneColor[marker.tone]}1a`, color: active ? '#fff' : toneColor[marker.tone] }}>
                  {marker.value}
                </span>
              )}
            </div>
          </div>
        </foreignObject>
      </g>
    </motion.g>
  )
}

export function MapLegend({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-4 text-[12px] text-muted">{children}</div>
}
