import type { CSSProperties, ReactElement } from 'react'
import mateBase from '../nuage/mate-base.png'

/** LocMate, le nuage. Seuls les yeux changent d'une expression à l'autre. */
export type MateMood = 'neutre' | 'content' | 'clin' | 'regarde' | 'concentre' | 'surpris' | 'repos'

// Repère du SVG : 1032 × 620. Œil gauche, œil droit, ligne des yeux, couleur.
const L = 441
const R = 604
const Y = 319
const EYE = '#0b2f80'

const bar = (cx: number, dx = 0, dy = 0, h = 112, w = 54) => (
  <rect key={cx} x={cx + dx - w / 2} y={Y + dy - h / 2} width={w} height={h} rx={Math.min(w, h) / 2} fill={EYE} />
)
const arc = (cx: number) => (
  <path key={cx} d={`M${cx - 34} 350 Q${cx} 262 ${cx + 34} 350`} fill="none" stroke={EYE} strokeWidth={32} strokeLinecap="round" />
)
const dot = (cx: number) => <circle key={cx} cx={cx} cy={Y} r={40} fill={EYE} />

const EYES: Record<MateMood, () => ReactElement[]> = {
  neutre: () => [bar(L), bar(R)],
  content: () => [arc(L), arc(R)],
  clin: () => [bar(L), arc(R)],
  regarde: () => [bar(L, 46), bar(R, 46)],
  concentre: () => [bar(L, 0, 6, 62), bar(R, 0, 6, 62)],
  surpris: () => [dot(L), dot(R)],
  repos: () => [bar(L, 0, 20, 26, 70), bar(R, 0, 20, 26, 70)],
}

const layer: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' }

export function Mate({ width = 48, mood = 'neutre' }: { width?: number; mood?: MateMood }) {
  const height = Math.round((width * 620) / 1032)
  const box: CSSProperties = { position: 'relative', display: 'inline-block', flex: 'none', width, height }
  return (
    <span style={box} role="img" aria-label="LocMate">
      <img src={mateBase} alt="" style={layer} draggable={false} />
      <svg viewBox="0 0 1032 620" style={layer} aria-hidden="true">
        {EYES[mood]()}
      </svg>
    </span>
  )
}
