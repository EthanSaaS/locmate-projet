import { Building2, Mail, Phone, Receipt, Send, ShieldCheck, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { TODAY } from '../data/seed'
import { dueOf, paidOf, statusOf, tenantBalance, totalOf } from '../lib/finance'
import { eur, fmtDate, monthLabel, capitalize } from '../lib/format'
import { echeanceStatusMeta, leaseStatusMeta, regimeMeta } from '../lib/status'
import { useStore } from '../store/store'
import { Avatar, Badge, Button, KeyValue, SectionLabel } from './ui/primitives'
import { Drawer } from './ui/overlay'

export function TenantDrawer() {
  const id = useStore((s) => s.tenantDrawer)
  const close = useStore((s) => s.openTenant)
  const t = useStore((s) => s.tenants.find((x) => x.id === id))
  const lot = useStore((s) => s.lots.find((l) => l.id === t?.lotId))
  const b = useStore((s) => s.buildings.find((x) => x.id === lot?.buildingId))
  const lease = useStore((s) => s.leases.find((l) => l.tenantId === id))
  const echeances = useStore((s) => s.echeances)
  const allRelances = useStore((s) => s.relances)
  const relances = allRelances.filter((r) => r.tenantId === id)
  const nav = useNavigate()
  const mine = echeances.filter((e) => e.tenantId === id).sort((a, b) => b.period.localeCompare(a.period))
  const balance = id ? tenantBalance(echeances, id) : 0
  const insuranceOk = t ? t.insuranceExpiry >= TODAY : true

  return (
    <Drawer open={!!t} onClose={() => close(null)} width={500} title={t ? `${t.civility} ${t.firstName} ${t.lastName}` : ''} subtitle={b && lot ? `${b.name} · Lot ${lot.number} · ${b.quartier}` : 'Sans bail actif'}>
      {t && (
        <div className="space-y-6 p-5">
          <div className="flex items-center gap-3.5">
            <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={44} />
            <div className="min-w-0 flex-1 space-y-1 text-[12.5px] text-ink-2">
              <div className="flex items-center gap-1.5"><Mail size={12} className="text-ink-3" /> {t.email}</div>
              <div className="flex items-center gap-1.5"><Phone size={12} className="text-ink-3" /> {t.phone}</div>
            </div>
            {lease && <Badge tone={leaseStatusMeta[lease.status].tone} dot>{leaseStatusMeta[lease.status].label}</Badge>}
          </div>

          <div className={`rounded-xl border p-4 ${balance > 0 ? 'border-danger/20 bg-danger-soft/60' : 'border-line bg-surface-2'}`}>
            <div className="text-[12px] text-ink-3">Solde locataire au {fmtDate(TODAY)}</div>
            <div className={`num mt-1 text-[26px] font-semibold tracking-[-0.02em] ${balance > 0 ? 'text-danger' : 'text-ink'}`}>{balance > 0 ? eur(balance, true) : 'À jour'}</div>
            {balance > 0 && <div className="mt-0.5 text-[12px] text-ink-2">{mine.filter((e) => e.due <= TODAY && dueOf(e) > 0).length} échéance(s) non soldée(s) · {relances.length ? `dernière relance le ${fmtDate(relances[relances.length - 1].date)}` : 'aucune relance envoyée'}</div>}
            <div className="mt-3 flex gap-2">
              {balance > 0 && (
                <Button size="sm" variant="primary" icon={<Send size={13} />} onClick={() => (close(null), nav(`/finances/loyers?relance=${t.id}`))}>
                  Préparer une relance
                </Button>
              )}
              <Button size="sm" icon={<Receipt size={13} />} onClick={() => (close(null), nav(`/finances/loyers?locataire=${t.id}`))}>
                Voir les échéances
              </Button>
              {lot && (
                <Button size="sm" variant="ghost" icon={<Building2 size={13} />} onClick={() => (close(null), nav(`/patrimoine/${lot.id}`))}>
                  Fiche du bien
                </Button>
              )}
            </div>
          </div>

          {lease && (
            <div>
              <SectionLabel>Bail</SectionLabel>
              <div className="mt-2 divide-y divide-line">
                <KeyValue label="Référence" value={lease.ref} />
                <KeyValue label="Régime" value={regimeMeta[lease.regime].label} />
                <KeyValue label="Période" value={`${fmtDate(lease.start)} → ${fmtDate(lease.end)}`} />
                <KeyValue label="Loyer + charges" value={`${eur(lease.rent)} + ${eur(lease.charges)}`} mono />
                <KeyValue label="Dépôt de garantie" value={eur(lease.deposit)} mono />
                <KeyValue label="Échéance" value={`Le ${lease.paymentDay} du mois`} />
              </div>
            </div>
          )}

          <div>
            <SectionLabel>Compte locataire</SectionLabel>
            <div className="mt-2 overflow-hidden rounded-lg border border-line">
              {mine.slice(0, 6).map((e) => {
                const st = statusOf(e)
                return (
                  <div key={e.id} className="flex items-center gap-3 border-b border-line px-3 py-2 text-[12.5px] last:border-0">
                    <span className="w-28 text-ink-2">{capitalize(monthLabel(e.period))}</span>
                    <span className="num flex-1 text-right text-ink-3">{eur(totalOf(e), true)}</span>
                    <span className="num w-24 text-right">{eur(paidOf(e), true)}</span>
                    <span className="w-20 text-right"><Badge tone={echeanceStatusMeta[st].tone}>{echeanceStatusMeta[st].label}</Badge></span>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <SectionLabel>Identité & dossier</SectionLabel>
            <div className="mt-2 divide-y divide-line">
              <KeyValue label="Né(e) le" value={`${fmtDate(t.birthDate, 'long')} à ${t.birthPlace}`} />
              <KeyValue label="Nationalité" value={t.nationality} />
              <KeyValue label="Profession" value={`${t.profession} — ${t.employer}`} />
              <KeyValue
                label="Assurance habitation"
                value={
                  <span className={`inline-flex items-center gap-1.5 ${insuranceOk ? 'text-ok' : 'text-danger'}`}>
                    {insuranceOk ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
                    {insuranceOk ? `Valide jusqu’au ${fmtDate(t.insuranceExpiry)}` : `Expirée le ${fmtDate(t.insuranceExpiry)}`}
                  </span>
                }
              />
            </div>
          </div>

          {relances.length > 0 && (
            <div>
              <SectionLabel>Relances</SectionLabel>
              <div className="mt-2 space-y-1.5">
                {relances.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-[12.5px]">
                    <span>{r.subject}</span>
                    <span className="text-ink-3">{fmtDate(r.date)} · {r.channel}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  )
}
