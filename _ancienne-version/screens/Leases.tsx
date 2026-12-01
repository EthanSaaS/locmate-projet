import { Check, FileSignature, RefreshCcw, Send } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { LeaseDocument } from '../components/LeaseDocument'
import { Avatar, Badge, Button, Card, cn, EmptyState, Tabs } from '../components/ui/primitives'
import { Drawer, Modal } from '../components/ui/overlay'
import { TODAY, daysBetween } from '../data/seed'
import type { Lease } from '../data/types'
import { eur, fmtDate, relDays } from '../lib/format'
import { leaseStatusMeta, regimeMeta } from '../lib/status'
import { useStore } from '../store/store'

type Tab = 'actifs' | 'echeance' | 'brouillon' | 'signature' | 'preavis'

export default function Leases() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const leases = useStore((s) => s.leases)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const tenants = useStore((s) => s.tenants)
  const owners = useStore((s) => s.owners)
  const validateLease = useStore((s) => s.validateLease)
  const signLease = useStore((s) => s.signLease)
  const toast = useStore((s) => s.toast)
  const addEvent = useStore((s) => s.addEvent)
  const tab = (params.get('onglet') as Tab) ?? 'actifs'
  const [review, setReview] = useState<Lease | null>(null)
  const [renew, setRenew] = useState<Lease | null>(null)

  const groups: Record<Tab, Lease[]> = {
    actifs: leases.filter((l) => l.status === 'actif'),
    echeance: leases.filter((l) => l.status === 'actif' && daysBetween(TODAY, l.end) <= 90),
    brouillon: leases.filter((l) => l.status === 'brouillon'),
    signature: leases.filter((l) => l.status === 'signature'),
    preavis: leases.filter((l) => l.status === 'preavis'),
  }
  const list = [...groups[tab]].sort((a, b) => (tab === 'actifs' ? a.ref.localeCompare(b.ref) : a.end.localeCompare(b.end)))

  return (
    <Page
      wide
      title="Locations & baux"
      subtitle={`${leases.length} baux · ${groups.actifs.length} actifs · ${groups.brouillon.length + groups.signature.length} en cours de signature`}
      actions={<Button variant="accent" icon={<FileSignature size={14} />} onClick={() => nav('/baux/nouveau')}>Créer un bail</Button>}
    >
      <Tabs<Tab>
        className="mb-4"
        value={tab}
        onChange={(t) => setParams(t === 'actifs' ? {} : { onglet: t }, { replace: true })}
        tabs={[
          { value: 'actifs', label: 'Actifs', count: groups.actifs.length },
          { value: 'echeance', label: 'À échéance · 90 j', count: groups.echeance.length },
          { value: 'brouillon', label: 'À valider', count: groups.brouillon.length },
          { value: 'signature', label: 'En signature', count: groups.signature.length },
          { value: 'preavis', label: 'Préavis', count: groups.preavis.length },
        ]}
      />
      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <EmptyState icon={<Check size={18} />} title="Rien à traiter ici" description="Tous les baux de cette catégorie ont été traités." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-[13px]">
              <thead>
                <tr className="border-b border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                  <th className="h-9 pl-4 font-medium">Référence</th>
                  <th className="font-medium">Bien</th>
                  <th className="font-medium">Locataire</th>
                  <th className="font-medium">Régime</th>
                  <th className="font-medium">Période</th>
                  <th className="text-right font-medium">Loyer</th>
                  <th className="pl-5 font-medium">Statut</th>
                  <th className="pr-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((l) => {
                  const lot = lots.find((x) => x.id === l.lotId)!
                  const b = buildings.find((x) => x.id === lot.buildingId)!
                  const t = tenants.find((x) => x.id === l.tenantId)!
                  const soon = daysBetween(TODAY, l.end) <= 90
                  return (
                    <tr key={l.id} className="group border-b border-line last:border-0 hover:bg-surface-2">
                      <td className="py-2.5 pl-4 font-mono text-[12px]">{l.ref}</td>
                      <td>
                        <button onClick={() => nav(`/patrimoine/${lot.id}`)} className="hover:underline">{b.name} · {lot.number}</button>
                      </td>
                      <td>
                        <span className="flex items-center gap-2">
                          <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={22} />
                          {t.firstName} {t.lastName}
                        </span>
                      </td>
                      <td><Badge tone={regimeMeta[l.regime].tone}>{regimeMeta[l.regime].short}</Badge></td>
                      <td className="num text-ink-2">
                        {fmtDate(l.start)} → <span className={cn(soon && l.status === 'actif' && 'font-medium text-warn')}>{fmtDate(l.end)}</span>
                        {soon && l.status === 'actif' && <span className="ml-1.5 text-[11.5px] text-warn">{relDays(l.end)}</span>}
                      </td>
                      <td className="num text-right font-medium">{eur(l.rent)}</td>
                      <td className="pl-5"><Badge tone={leaseStatusMeta[l.status].tone} dot>{leaseStatusMeta[l.status].label}</Badge></td>
                      <td className="pr-4 text-right">
                        {l.status === 'brouillon' && <Button size="sm" variant="primary" onClick={() => setReview(l)}>Relire et valider</Button>}
                        {l.status === 'signature' && <Button size="sm" onClick={() => (signLease(l.id), toast({ title: 'Signature reçue (simulation)', description: `Bail ${l.ref} signé par toutes les parties.`, tone: 'success' }))}>Simuler la signature</Button>}
                        {l.status === 'actif' && soon && <Button size="sm" icon={<RefreshCcw size={12} />} onClick={() => setRenew(l)}>Décider</Button>}
                        {(l.status === 'preavis' || (l.status === 'actif' && !soon)) && (
                          <Button size="sm" variant="ghost" onClick={() => nav(`/patrimoine/${lot.id}?onglet=bail`)}>Ouvrir</Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={!!review}
        onClose={() => setReview(null)}
        width={760}
        title={review ? `Bail ${review.ref}` : ''}
        subtitle="Préparé par Hugo Fabre · relecture avant envoi en signature"
        actions={
          review && (
            <Button size="sm" variant="primary" icon={<Send size={13} />} onClick={() => (validateLease(review.id), toast({ title: 'Bail validé et envoyé pour signature (simulation)', tone: 'success' }), setReview(null))}>
              Valider et envoyer
            </Button>
          )
        }
      >
        {review && (
          <div className="bg-sunken p-6">
            <LeaseDocument
              d={{
                ref: review.ref,
                regime: review.regime,
                lot: lots.find((x) => x.id === review.lotId),
                building: buildings.find((b) => b.id === lots.find((x) => x.id === review.lotId)?.buildingId),
                owner: owners.find((o) => o.id === review.ownerId),
                tenant: { ...tenants.find((t) => t.id === review.tenantId)!, docNumber: 'XXXXXX (masqué)' },
                start: review.start,
                months: review.months,
                rent: review.rent,
                charges: review.charges,
                deposit: review.deposit,
                paymentDay: review.paymentDay,
                indexation: review.indexation,
                clauses: [],
              }}
            />
          </div>
        )}
      </Drawer>

      <Modal open={!!renew} onClose={() => setRenew(null)} title="Décision de renouvellement" subtitle={renew ? `Bail ${renew.ref} · échéance le ${fmtDate(renew.end, 'long')}` : ''} width={480}>
        <div className="space-y-2 px-5 pb-5">
          {[
            ['Proposer le renouvellement aux mêmes conditions', 'Un avenant est préparé et soumis au propriétaire pour accord.'],
            ['Proposer le renouvellement avec révision du loyer', 'Selon les règles du régime et les clauses du bail.'],
            ['Ne pas renouveler', 'LocMate prépare le courrier et planifie l’état des lieux de sortie.'],
          ].map(([t, d]) => (
            <button
              key={t}
              onClick={() => {
                if (renew) addEvent({ date: TODAY, lotId: renew.lotId, kind: 'bail', label: `Décision de renouvellement : ${t.toLowerCase()}`, actor: 'Camille Rinaldi' })
                toast({ title: 'Décision enregistrée', description: `${t} — propriétaire notifié pour accord.`, tone: 'success' })
                setRenew(null)
              }}
              className="w-full rounded-xl border border-line p-3.5 text-left transition hover:border-line-strong hover:bg-surface-2"
            >
              <div className="text-[13px] font-medium">{t}</div>
              <div className="mt-0.5 text-[12px] text-ink-3">{d}</div>
            </button>
          ))}
        </div>
      </Modal>
    </Page>
  )
}
