import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowUp, Building, Columns3, Download, LayoutGrid, List, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { FloorPlan, StackingPlan } from '../components/ui/illustrations'
import { Avatar, Badge, Button, Card, Checkbox, cn, Input, Segmented, Select } from '../components/ui/primitives'
import { Popover } from '../components/ui/overlay'
import type { Lot, LotStatus, Quartier } from '../data/types'
import { eur, fmtDate, fmtNum, pct } from '../lib/format'
import { lotStatusMeta, regimeMeta } from '../lib/status'
import { useStore } from '../store/store'

type View = 'liste' | 'galerie' | 'immeubles'
type ColKey = 'quartier' | 'type' | 'surface' | 'floor' | 'owner' | 'tenant' | 'rent' | 'charges' | 'regime' | 'end' | 'status'
const allCols: { key: ColKey; label: string; align?: 'right' }[] = [
  { key: 'quartier', label: 'Quartier' },
  { key: 'type', label: 'Typologie' },
  { key: 'surface', label: 'Surface', align: 'right' },
  { key: 'floor', label: 'Étage', align: 'right' },
  { key: 'owner', label: 'Propriétaire' },
  { key: 'tenant', label: 'Locataire' },
  { key: 'rent', label: 'Loyer', align: 'right' },
  { key: 'charges', label: 'Charges', align: 'right' },
  { key: 'regime', label: 'Régime' },
  { key: 'end', label: 'Fin de bail' },
  { key: 'status', label: 'Statut' },
]

export default function Portfolio() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const tenants = useStore((s) => s.tenants)
  const leases = useStore((s) => s.leases)
  const toast = useStore((s) => s.toast)
  const [view, setView] = useState<View>(params.get('immeuble') ? 'liste' : 'liste')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<{ key: ColKey | 'lot'; dir: 1 | -1 }>({ key: 'lot', dir: 1 })
  const [cols, setCols] = useState<ColKey[]>(['quartier', 'type', 'surface', 'owner', 'tenant', 'rent', 'regime', 'end', 'status'])
  const status = (params.get('statut') as LotStatus | null) ?? 'tous'
  const quartier = params.get('quartier') ?? ''
  const buildingF = params.get('immeuble') ?? ''
  const regime = params.get('regime') ?? ''

  const setParam = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v && v !== 'tous') p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  const rows = useMemo(() => {
    return lots.map((l) => {
      const b = buildings.find((x) => x.id === l.buildingId)!
      const o = owners.find((x) => x.id === l.ownerId)
      const t = tenants.find((x) => x.id === l.tenantId)
      const lease = leases.find((x) => x.id === l.leaseId)
      return { l, b, o, t, lease }
    })
  }, [lots, buildings, owners, tenants, leases])

  const filtered = useMemo(() => {
    const qq = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    const res = rows.filter(({ l, b, o, t }) => {
      if (status !== 'tous' && l.status !== status) return false
      if (quartier && b.quartier !== quartier) return false
      if (buildingF && b.id !== buildingF) return false
      if (regime && b.regime !== regime) return false
      if (qq) {
        const hay = `${b.name} ${l.number} ${b.address} ${b.quartier} ${o?.name} ${t?.firstName} ${t?.lastName} ${l.type}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        if (!qq.split(/\s+/).every((w) => hay.includes(w))) return false
      }
      return true
    })
    const val = (r: (typeof rows)[number]): string | number => {
      switch (sort.key) {
        case 'lot': return `${r.b.name}-${String(r.l.floor).padStart(2, '0')}${r.l.number}`
        case 'quartier': return r.b.quartier
        case 'type': return r.l.rooms
        case 'surface': return r.l.surface
        case 'floor': return r.l.floor
        case 'owner': return r.o?.name ?? ''
        case 'tenant': return r.t?.lastName ?? 'zzz'
        case 'rent': return r.l.rent
        case 'charges': return r.l.charges
        case 'regime': return r.b.regime
        case 'end': return r.lease?.end ?? '9999'
        case 'status': return r.l.status
      }
    }
    return [...res].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir)
  }, [rows, q, status, quartier, buildingF, regime, sort])

  const counts = useMemo(() => {
    const c: Record<string, number> = { tous: lots.length }
    lots.forEach((l) => (c[l.status] = (c[l.status] ?? 0) + 1))
    return c
  }, [lots])
  const totalSurface = lots.reduce((a, l) => a + l.surface, 0)
  const rentRoll = filtered.filter((r) => r.l.status === 'loue' || r.l.status === 'preavis').reduce((a, r) => a + r.l.rent, 0)

  const exportCsv = () => {
    const header = ['Immeuble', 'Lot', 'Quartier', 'Typologie', 'Surface m2', 'Propriétaire', 'Locataire', 'Loyer', 'Charges', 'Régime', 'Statut']
    const lines = filtered.map(({ l, b, o, t }) => [b.name, l.number, b.quartier, l.type, l.surface, o?.name ?? '', t ? `${t.firstName} ${t.lastName}` : '', l.rent, l.charges, regimeMeta[b.regime].short, lotStatusMeta[l.status].label].join(';'))
    const blob = new Blob(['﻿' + [header.join(';'), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'locmate-patrimoine.csv'
    a.click()
    toast({ title: `${filtered.length} lots exportés`, description: 'Fichier locmate-patrimoine.csv téléchargé.', tone: 'success' })
  }

  const activeFilters = [quartier && { k: 'quartier', label: quartier }, buildingF && { k: 'immeuble', label: buildings.find((b) => b.id === buildingF)?.name }, regime && { k: 'regime', label: regimeMeta[regime as 'libre'].short }].filter(Boolean) as { k: string; label: string }[]

  return (
    <Page
      wide
      title="Patrimoine"
      subtitle={`${lots.length} lots · ${buildings.length} immeubles · ${fmtNum(totalSurface)} m² sous gestion`}
      actions={
        <>
          <Button icon={<Download size={14} />} onClick={exportCsv}>
            Exporter
          </Button>
          <Segmented<View>
            value={view}
            onChange={setView}
            options={[
              { value: 'liste', label: 'Liste', icon: <List size={13} /> },
              { value: 'galerie', label: 'Galerie', icon: <LayoutGrid size={13} /> },
              { value: 'immeubles', label: 'Immeubles', icon: <Building size={13} /> },
            ]}
          />
        </>
      }
    >
      {/* Barre de filtres */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[280px]">
          <Search size={13.5} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Immeuble, lot, locataire, propriétaire…" className="pl-8" />
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-[8px] border border-line bg-surface p-[2px] shadow-sm">
          {(['tous', 'loue', 'vacant', 'preavis', 'travaux', 'signature'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setParam('statut', s)}
              className={cn('flex h-[26px] items-center gap-1.5 rounded-[6px] px-2 text-[12.5px] transition-colors', status === s ? 'bg-sunken font-medium text-ink' : 'text-ink-3 hover:text-ink')}
            >
              {s !== 'tous' && <span className="h-1.5 w-1.5 rounded-full" style={{ background: lotStatusMeta[s].ink }} />}
              {s === 'tous' ? 'Tous' : lotStatusMeta[s].label}
              <span className="num text-[11px] text-ink-4">{counts[s] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="w-[160px]">
          <Select value={quartier} onChange={(e) => setParam('quartier', e.target.value)}>
            <option value="">Tous les quartiers</option>
            {(['Monte-Carlo', 'La Condamine', 'Fontvieille', 'Larvotto', 'Jardin Exotique', 'Moneghetti'] as Quartier[]).map((q) => (
              <option key={q}>{q}</option>
            ))}
          </Select>
        </div>
        <div className="w-[150px]">
          <Select value={regime} onChange={(e) => setParam('regime', e.target.value)}>
            <option value="">Tous les régimes</option>
            <option value="libre">Secteur libre</option>
            <option value="protege">Secteur protégé</option>
          </Select>
        </div>
        {view === 'liste' && (
          <Popover
            align="right"
            width={220}
            trigger={({ toggle }) => (
              <Button icon={<Columns3 size={14} />} onClick={toggle} className="ml-auto">
                Colonnes
              </Button>
            )}
          >
            {() => (
              <div className="py-1">
                <div className="px-2 pb-1.5 text-[11px] font-medium tracking-[0.04em] text-ink-3 uppercase">Colonnes affichées</div>
                {allCols.map((c) => (
                  <label key={c.key} className="flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-2 text-[13px] hover:bg-sunken">
                    <Checkbox checked={cols.includes(c.key)} onChange={(v) => setCols(v ? allCols.map((x) => x.key).filter((k) => cols.includes(k) || k === c.key) : cols.filter((k) => k !== c.key))} />
                    {c.label}
                  </label>
                ))}
              </div>
            )}
          </Popover>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="mb-3 flex items-center gap-2">
          {activeFilters.map((f) => (
            <button key={f.k} onClick={() => setParam(f.k, '')} className="flex h-6 items-center gap-1.5 rounded-full border border-line bg-surface pr-1.5 pl-2.5 text-[12px] text-ink-2 hover:border-line-strong">
              {f.label} <X size={11} />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {view === 'liste' && (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-[13px] [&_td]:whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                      <Th label="Lot" k="lot" sort={sort} setSort={setSort} className="pl-4" />
                      {allCols.filter((c) => cols.includes(c.key)).map((c) => (
                        <Th key={c.key} label={c.label} k={c.key} sort={sort} setSort={setSort} align={c.align} />
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(({ l, b, o, t, lease }) => (
                      <tr key={l.id} onClick={() => nav(`/patrimoine/${l.id}`)} className="group cursor-pointer border-b border-line last:border-0 hover:bg-surface-2">
                        <td className="py-2 pr-3 pl-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-11 shrink-0 overflow-hidden rounded-[5px] border border-line bg-surface p-[2px]">
                              <FloorPlan seed={l.seed} rooms={l.rooms} labels={false} />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate font-medium text-ink">{b.name} · {l.number}</div>
                              <div className="truncate text-[11.5px] text-ink-3">{b.address}</div>
                            </div>
                          </div>
                        </td>
                        {cols.includes('quartier') && <td className="px-3 text-ink-2">{b.quartier}</td>}
                        {cols.includes('type') && <td className="px-3 text-ink-2">{l.type}</td>}
                        {cols.includes('surface') && <td className="num px-3 text-right text-ink-2">{l.surface} m²</td>}
                        {cols.includes('floor') && <td className="num px-3 text-right text-ink-2">{l.floor}</td>}
                        {cols.includes('owner') && <td className="max-w-[180px] truncate px-3 text-ink-2">{o?.name}</td>}
                        {cols.includes('tenant') && (
                          <td className="max-w-[170px] px-3">
                            {t ? (
                              <span className="flex items-center gap-2 truncate text-ink-2">
                                <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={20} />
                                <span className="truncate">{t.firstName[0]}. {t.lastName}</span>
                              </span>
                            ) : (
                              <span className="text-ink-4">—</span>
                            )}
                          </td>
                        )}
                        {cols.includes('rent') && <td className="num px-3 text-right font-medium">{eur(l.rent)}</td>}
                        {cols.includes('charges') && <td className="num px-3 text-right text-ink-2">{eur(l.charges)}</td>}
                        {cols.includes('regime') && (
                          <td className="px-3">
                            <Badge tone={regimeMeta[b.regime].tone}>{regimeMeta[b.regime].short}</Badge>
                          </td>
                        )}
                        {cols.includes('end') && <td className="num px-3 text-ink-2">{lease ? fmtDate(lease.end) : <span className="text-ink-4">—</span>}</td>}
                        {cols.includes('status') && (
                          <td className="px-3 pr-4">
                            <Badge tone={lotStatusMeta[l.status].tone} dot>{lotStatusMeta[l.status].label}</Badge>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-line bg-surface-2 px-4 py-2.5 text-[12px] text-ink-3">
                <span>{filtered.length} lots affichés</span>
                <span className="num">Loyers en place : <b className="font-medium text-ink">{eur(rentRoll)}</b> / mois</span>
              </div>
            </Card>
          )}

          {view === 'galerie' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filtered.map(({ l, b, t }, i) => (
                <motion.button
                  key={l.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 16) * 0.02 }}
                  onClick={() => nav(`/patrimoine/${l.id}`)}
                  className="group overflow-hidden rounded-xl border border-line bg-surface text-left shadow-sm transition hover:-translate-y-[1px] hover:border-line-strong hover:shadow-md"
                >
                  <div className="relative border-b border-line bg-surface-2 px-6 pt-5 pb-3">
                    <FloorPlan seed={l.seed} rooms={l.rooms} terrace={l.view === 'Mer' || l.type === 'Penthouse'} />
                    <div className="absolute top-2.5 left-2.5">
                      <Badge tone={lotStatusMeta[l.status].tone} dot>{lotStatusMeta[l.status].label}</Badge>
                    </div>
                    <div className="absolute top-2.5 right-2.5 rounded-[5px] bg-surface/90 px-1.5 py-0.5 text-[11px] text-ink-3 ring-1 ring-line">Vue {l.view.toLowerCase()}</div>
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium">{b.name} · {l.number}</div>
                        <div className="truncate text-[12px] text-ink-3">{b.quartier} · {l.type} · {l.surface} m² · {l.floor}e ét.</div>
                      </div>
                      <div className="text-right">
                        <div className="num text-[13.5px] font-semibold">{eur(l.rent)}</div>
                        <div className="text-[11px] text-ink-3">/ mois</div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[12px]">
                      {t ? (
                        <span className="flex items-center gap-1.5 text-ink-2">
                          <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={18} />
                          {t.firstName} {t.lastName}
                        </span>
                      ) : (
                        <span className="text-ink-3">Disponible à la location</span>
                      )}
                      <Badge tone={regimeMeta[b.regime].tone}>{regimeMeta[b.regime].short}</Badge>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {view === 'immeubles' && (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {buildings
                .filter((b) => (!quartier || b.quartier === quartier) && (!regime || b.regime === regime))
                .map((b, i) => {
                  const bl = lots.filter((l) => l.buildingId === b.id)
                  const occ = bl.filter((l) => l.status === 'loue' || l.status === 'preavis').length
                  const rent = bl.filter((l) => l.status === 'loue' || l.status === 'preavis').reduce((a, l) => a + l.rent, 0)
                  return (
                    <motion.div key={b.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <Card className="p-4">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div>
                            <button onClick={() => (setParam('immeuble', b.id), setView('liste'))} className="text-[14.5px] font-semibold tracking-[-0.01em] hover:underline">
                              {b.name}
                            </button>
                            <div className="text-[12px] text-ink-3">{b.address} · {b.quartier}</div>
                          </div>
                          <Badge tone={regimeMeta[b.regime].tone}>{b.regime === 'protege' ? `Protégé · ${b.built}` : `Libre · ${b.built}`}</Badge>
                        </div>
                        <div className="grid grid-cols-[1fr_120px] gap-5">
                          <StackingPlan building={b} lots={bl} onSelect={(l) => nav(`/patrimoine/${l.id}`)} />
                          <div className="flex flex-col justify-end gap-3 text-[12px]">
                            <div>
                              <div className="text-ink-3">Occupation</div>
                              <div className="num text-[17px] font-semibold">{pct((occ / bl.length) * 100, 0)}</div>
                            </div>
                            <div>
                              <div className="text-ink-3">Loyers en place</div>
                              <div className="num text-[14px] font-medium">{eur(rent)}</div>
                            </div>
                            <div>
                              <div className="text-ink-3">Lots</div>
                              <div className="num text-[14px] font-medium">{bl.length} · {b.floors} étages</div>
                            </div>
                            <div className="text-ink-3">Syndic : {b.syndic}</div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )
                })}
              <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-ink-3 md:col-span-2 2xl:col-span-3">
                {(Object.keys(lotStatusMeta) as LotStatus[]).map((s) => (
                  <span key={s} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: lotStatusMeta[s].fill, boxShadow: `inset 0 0 0 1px ${lotStatusMeta[s].ink}33` }} />
                    {lotStatusMeta[s].label}
                  </span>
                ))}
                <span className="ml-auto">Largeur des cellules proportionnelle à la surface · cliquez un lot pour ouvrir sa fiche</span>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </Page>
  )
}

function Th({ label, k, sort, setSort, align, className }: { label: string; k: ColKey | 'lot'; sort: { key: string; dir: 1 | -1 }; setSort: (s: { key: ColKey | 'lot'; dir: 1 | -1 }) => void; align?: 'right'; className?: string }) {
  const active = sort.key === k
  return (
    <th className={cn('h-9 px-3 font-medium whitespace-nowrap', align === 'right' && 'text-right', className)}>
      <button onClick={() => setSort({ key: k, dir: active ? (sort.dir === 1 ? -1 : 1) : 1 })} className={cn('inline-flex items-center gap-1 hover:text-ink', active && 'text-ink')}>
        {label}
        {active && (sort.dir === 1 ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </button>
    </th>
  )
}
