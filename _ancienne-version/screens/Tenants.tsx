import { Search, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Page } from '../components/layout/AppShell'
import { Avatar, Badge, Card, cn, Input, Segmented } from '../components/ui/primitives'
import { TODAY } from '../data/seed'
import { tenantBalance } from '../lib/finance'
import { eur, fmtDate } from '../lib/format'
import { leaseStatusMeta } from '../lib/status'
import { useStore } from '../store/store'

export default function Tenants() {
  const tenants = useStore((s) => s.tenants)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const leases = useStore((s) => s.leases)
  const echeances = useStore((s) => s.echeances)
  const openTenant = useStore((s) => s.openTenant)
  const [q, setQ] = useState('')
  const [f, setF] = useState<'tous' | 'debiteurs' | 'assurance'>('tous')
  const rows = useMemo(
    () =>
      tenants
        .filter((t) => t.lotId)
        .map((t) => {
          const l = lots.find((x) => x.id === t.lotId)!
          const b = buildings.find((x) => x.id === l.buildingId)!
          const lease = leases.find((x) => x.tenantId === t.id)
          return { t, l, b, lease, bal: tenantBalance(echeances, t.id) }
        }),
    [tenants, lots, buildings, leases, echeances],
  )
  const list = rows
    .filter((r) => (f === 'tous' ? true : f === 'debiteurs' ? r.bal > 0 : r.t.insuranceExpiry < '2026-11-15'))
    .filter((r) => `${r.t.firstName} ${r.t.lastName} ${r.b.name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.bal - a.bal || a.t.lastName.localeCompare(b.t.lastName))
  return (
    <Page wide title="Locataires" subtitle={`${rows.length} locataires · ${rows.filter((r) => r.bal > 0).length} avec un solde débiteur`}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[280px]">
          <Search size={13.5} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un locataire…" className="pl-8" />
        </div>
        <Segmented value={f} onChange={setF} options={[{ value: 'tous', label: 'Tous' }, { value: 'debiteurs', label: 'Débiteurs' }, { value: 'assurance', label: 'Assurance à surveiller' }]} />
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                <th className="h-9 pl-4 font-medium">Locataire</th>
                <th className="font-medium">Bien</th>
                <th className="font-medium">Bail</th>
                <th className="font-medium">Assurance</th>
                <th className="text-right font-medium">Loyer CC</th>
                <th className="pr-4 text-right font-medium">Solde</th>
              </tr>
            </thead>
            <tbody>
              {list.map(({ t, l, b, lease, bal }) => (
                <tr key={t.id} onClick={() => openTenant(t.id)} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="py-2 pl-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={26} />
                      <div>
                        <div className="font-medium">{t.civility} {t.firstName} {t.lastName}</div>
                        <div className="text-[11.5px] text-ink-3">{t.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-ink-2">{b.name} · {l.number}</td>
                  <td>{lease && <Badge tone={leaseStatusMeta[lease.status].tone} dot>{leaseStatusMeta[lease.status].label}</Badge>}</td>
                  <td>
                    <span className={cn('flex items-center gap-1.5 text-[12px]', t.insuranceExpiry < TODAY ? 'text-danger' : t.insuranceExpiry < '2026-11-15' ? 'text-warn' : 'text-ink-3')}>
                      {t.insuranceExpiry < TODAY ? <ShieldAlert size={13} /> : <ShieldCheck size={13} />}
                      {fmtDate(t.insuranceExpiry)}
                    </span>
                  </td>
                  <td className="num text-right">{lease ? eur(lease.rent + lease.charges) : '—'}</td>
                  <td className={cn('num pr-4 text-right font-medium', bal > 0 ? 'text-danger' : 'text-ok')}>{bal > 0 ? eur(bal, true) : 'À jour'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Page>
  )
}
