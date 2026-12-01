import { CheckCircle2, Download, Scale } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Page } from '../components/layout/AppShell'
import { Badge, Button, Card, CardHeader, cn, DemoNote, Segmented } from '../components/ui/primitives'
import { PERIOD } from '../data/seed'
import { r2 } from '../lib/finance'
import { eur, fmtDate } from '../lib/format'
import { useMetrics } from '../lib/selectors'
import { useStore } from '../store/store'

interface Entry {
  date: string
  journal: 'BQ' | 'HO' | 'OD' | 'AC'
  piece: string
  label: string
  account: string
  debit: number
  credit: number
}

export default function Accounting() {
  const m = useMetrics()
  const echeances = useStore((s) => s.echeances)
  const tenants = useStore((s) => s.tenants)
  const expenses = useStore((s) => s.expenses)
  const owners = useStore((s) => s.owners)
  const leases = useStore((s) => s.leases)
  const toast = useStore((s) => s.toast)
  const [journal, setJournal] = useState<'tous' | Entry['journal']>('tous')

  const entries = useMemo(() => {
    const out: Entry[] = []
    echeances
      .filter((e) => e.period === PERIOD)
      .forEach((e) => {
        const t = tenants.find((x) => x.id === e.tenantId)!
        e.payments.forEach((p, i) => {
          out.push({ date: p.date, journal: 'BQ', piece: `BQ-${e.id.slice(-10)}-${i}`, label: `Règlement ${t.lastName} — ${p.mode.toLowerCase()}`, account: `411 ${t.lastName.toUpperCase()}`, debit: 0, credit: p.amount })
        })
      })
    m.statements.forEach(({ owner, st }) => {
      if (st.commission) out.push({ date: '2026-10-15', journal: 'HO', piece: `HO-2610-${owner.id}`, label: `Honoraires de gestion octobre — ${owner.name}`, account: `467 ${owner.id.toUpperCase()}`, debit: st.commission, credit: 0 })
    })
    expenses.forEach((x) => {
      const o = owners.find((y) => y.id === x.ownerId)!
      out.push({ date: x.date, journal: 'AC', piece: `AC-${x.id}`, label: `${x.label} — ${x.supplier}`, account: `467 ${o.id.toUpperCase()}`, debit: x.amount, credit: 0 })
    })
    m.statements
      .filter((s) => s.rev.status === 'vire' || s.rev.status === 'en_cours')
      .forEach(({ owner, st }) => out.push({ date: '2026-10-10', journal: 'BQ', piece: `VIR-2610-${owner.id}`, label: `Reversement octobre — ${owner.name}`, account: `467 ${owner.id.toUpperCase()}`, debit: st.net, credit: 0 }))
    return out.sort((a, b) => b.date.localeCompare(a.date))
  }, [echeances, tenants, expenses, owners, m.statements])

  const ownersBal = r2(m.statements.filter((s) => s.rev.status !== 'vire' && s.rev.status !== 'en_cours').reduce((a, s) => a + s.st.net, 0))
  const deposits = r2(leases.filter((l) => l.status === 'actif' || l.status === 'preavis').reduce((a, l) => a + l.deposit, 0))
  const fees = r2(m.statements.reduce((a, s) => a + s.st.commission, 0))
  const charges = r2(m.statements.reduce((a, s) => a + s.st.chargesKept, 0))
  const bank = r2(ownersBal + deposits + fees + charges)
  const list = entries.filter((e) => journal === 'tous' || e.journal === journal)

  const exportCsv = () => {
    const rows = ['Date;Journal;Pièce;Libellé;Compte;Débit;Crédit', ...entries.map((e) => [e.date, e.journal, e.piece, e.label, e.account, e.debit.toFixed(2).replace('.', ','), e.credit.toFixed(2).replace('.', ',')].join(';'))]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    a.download = 'locmate-journal-octobre-2026.csv'
    a.click()
    toast({ title: `${entries.length} écritures exportées`, description: 'locmate-journal-octobre-2026.csv', tone: 'success' })
  }

  return (
    <Page wide title="Comptabilité mandant" subtitle="Comptes de tiers, trésorerie, journal et justification des soldes" actions={<Button icon={<Download size={14} />} onClick={exportCsv}>Exporter le journal</Button>}>
      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader icon={<Scale size={14} />} title="Justification de la trésorerie mandant" subtitle="Au 15 octobre 2026" right={<Badge tone="ok" dot>Équilibrée</Badge>} />
          <div className="px-4 pb-4 text-[13px]">
            {[
              ['Comptes propriétaires créditeurs (à reverser)', ownersBal],
              ['Dépôts de garantie détenus', deposits],
              ['Honoraires d’octobre à prélever', fees],
              ['Provisions sur charges encaissées', charges],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between border-b border-line py-2">
                <span className="text-ink-2">{k}</span>
                <span className="num">{eur(v as number, true)}</span>
              </div>
            ))}
            <div className="flex justify-between py-2.5 font-semibold">
              <span>Solde attendu du compte mandant</span>
              <span className="num">{eur(bank, true)}</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-ok-soft px-3 py-2 text-[12.5px] text-ok">
              <CheckCircle2 size={14} /> Relevé bancaire au 15/10 : {eur(bank, true)} · écart 0,00 €
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Comptes de tiers" subtitle="Soldes à date" />
          <div className="grid grid-cols-2 gap-px bg-line">
            {[
              ['Propriétaires', `${m.statements.length} comptes`, eur(ownersBal)],
              ['Locataires débiteurs', `${m.lateTenants.length + m.partialCount} comptes`, eur(m.unpaid)],
              ['Dépôts de garantie', `${leases.filter((l) => l.status === 'actif' || l.status === 'preavis').length} dépôts`, eur(deposits)],
              ['Fournisseurs', `${expenses.length} factures`, eur(expenses.reduce((a, x) => a + x.amount, 0))],
            ].map(([k, s, v]) => (
              <div key={k} className="bg-surface p-4">
                <div className="text-[12px] text-ink-3">{k}</div>
                <div className="num mt-1 text-[18px] font-semibold tracking-[-0.02em]">{v}</div>
                <div className="text-[11.5px] text-ink-3">{s}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <div className="text-[13px] font-semibold">Journal des écritures · octobre 2026</div>
            <div className="text-[12px] text-ink-3">Généré automatiquement à partir des opérations · {entries.length} écritures</div>
          </div>
          <Segmented size="sm" value={journal} onChange={setJournal} options={[{ value: 'tous', label: 'Tous' }, { value: 'BQ', label: 'Banque' }, { value: 'HO', label: 'Honoraires' }, { value: 'AC', label: 'Achats' }]} />
        </div>
        <div className="max-h-[560px] overflow-auto border-t border-line">
          <table className="w-full min-w-[900px] text-[12.5px]">
            <thead className="sticky top-0 bg-surface-2">
              <tr className="border-b border-line text-left text-[11.5px] text-ink-3">
                <th className="h-8 pl-4 font-medium">Date</th>
                <th className="font-medium">Jnl</th>
                <th className="font-medium">Pièce</th>
                <th className="font-medium">Libellé</th>
                <th className="font-medium">Compte</th>
                <th className="text-right font-medium">Débit</th>
                <th className="pr-4 text-right font-medium">Crédit</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 120).map((e, i) => (
                <tr key={i} className="border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="num py-1.5 pl-4 text-ink-2">{fmtDate(e.date, 'numeric')}</td>
                  <td><span className={cn('rounded px-1.5 py-0.5 font-mono text-[10.5px]', { BQ: 'bg-info-soft text-info', HO: 'bg-accent-soft text-accent', AC: 'bg-warn-soft text-warn', OD: 'bg-sunken text-ink-2' }[e.journal])}>{e.journal}</span></td>
                  <td className="font-mono text-[11px] text-ink-3">{e.piece}</td>
                  <td className="max-w-[340px] truncate">{e.label}</td>
                  <td className="font-mono text-[11px] text-ink-2">{e.account}</td>
                  <td className="num text-right">{e.debit ? eur(e.debit, true) : ''}</td>
                  <td className="num pr-4 text-right">{e.credit ? eur(e.credit, true) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <DemoNote className="mt-4">Plan de comptes et schémas d’écritures illustratifs. La comptabilité mandant de production sera définie et validée avec un expert-comptable.</DemoNote>
    </Page>
  )
}
