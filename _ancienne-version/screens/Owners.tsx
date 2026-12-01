import { motion } from 'motion/react'
import { Search, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Avatar, Badge, Card, Input, Segmented } from '../components/ui/primitives'
import { eur, pct } from '../lib/format'
import { useMetrics } from '../lib/selectors'
import { revStatusMeta } from '../lib/status'
import { useStore } from '../store/store'

export default function Owners() {
  const m = useMetrics()
  const nav = useNavigate()
  const lots = useStore((s) => s.lots)
  const mandates = useStore((s) => s.mandates)
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<'tous' | 'personne' | 'societe'>('tous')
  const rows = m.statements.filter(({ owner }) => (kind === 'tous' || owner.kind === kind) && owner.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page wide title="Propriétaires" subtitle={`${m.statements.length} mandants · ${m.statements.filter((s) => s.owner.portal).length} avec un espace propriétaire actif`}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[280px]">
          <Search size={13.5} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un propriétaire…" className="pl-8" />
        </div>
        <Segmented value={kind} onChange={setKind} options={[{ value: 'tous', label: 'Tous' }, { value: 'personne', label: 'Personnes physiques' }, { value: 'societe', label: 'Sociétés' }]} />
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ owner, st, rev }, i) => {
          const ol = lots.filter((l) => l.ownerId === owner.id)
          const occ = ol.filter((l) => l.status === 'loue' || l.status === 'preavis').length
          const md = mandates.find((x) => x.ownerId === owner.id)!
          return (
            <motion.button key={owner.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.025 }} onClick={() => nav(`/proprietaires/${owner.id}`)} className="text-left">
              <Card className="h-full p-4 transition hover:-translate-y-[1px] hover:border-line-strong hover:shadow-md">
                <div className="flex items-start gap-3">
                  <Avatar name={owner.name} hue={owner.hue} size={36} square={owner.kind === 'societe'} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-medium">{owner.name}</div>
                    <div className="truncate text-[12px] text-ink-3">{owner.kind === 'societe' ? `Repr. ${owner.representative}` : owner.nationality} · {md.ref}</div>
                  </div>
                  {owner.portal && (
                    <span title="Espace propriétaire actif" className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-accent">
                      <Smartphone size={12} />
                    </span>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-[12px]">
                  <div>
                    <div className="text-ink-3">Lots</div>
                    <div className="num mt-0.5 font-medium">{ol.length} <span className="font-normal text-ink-3">· {pct((occ / ol.length) * 100, 0)}</span></div>
                  </div>
                  <div>
                    <div className="text-ink-3">Net octobre</div>
                    <div className="num mt-0.5 font-medium">{eur(st.net)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-ink-3">Reversement</div>
                    <div className="mt-0.5"><Badge tone={revStatusMeta[rev.status].tone} dot>{revStatusMeta[rev.status].label}</Badge></div>
                  </div>
                </div>
              </Card>
            </motion.button>
          )
        })}
      </div>
    </Page>
  )
}
