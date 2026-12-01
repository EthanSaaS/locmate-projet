import type { CSSProperties } from 'react'
import { Mate } from './Mate'

/**
 * Logo LocMate : le nuage puis le nom.
 * `size` est la taille du nom en pixels. En-tête de l'application : 17. Connexion : 52.
 * `dark` : sur fond sombre, « Loc » en blanc, « Mate » en dégradé, sans point.
 */
export function Logo({ size = 17, dark = false }: { size?: number; dark?: boolean }) {
  const row: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: Math.round(size * 0.4) }
  const name: CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: size, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap', color: dark ? '#ffffff' : '#0a1430' }
  const mateText: CSSProperties = dark ? { background: 'linear-gradient(90deg, #5b9bff, #9fd0ff)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : {}
  const point: CSSProperties = { display: 'inline-block', width: '0.27em', height: '0.27em', marginLeft: '0.06em', borderRadius: '50%', background: '#0b3fd0' }
  return (
    <span style={row}>
      <Mate width={Math.round(size * 2.2)} />
      <span style={name}>
        Loc<span style={mateText}>Mate</span>
        {!dark && <span style={point} />}
      </span>
    </span>
  )
}
