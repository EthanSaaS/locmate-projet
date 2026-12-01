import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AGENCY, addMonths } from '../data/seed'
import type { Building, Lot, Owner, Regime } from '../data/types'
import { fmtDate, eur } from '../lib/format'
import { euroWords } from '../lib/words'
import { cn } from './ui/primitives'

export interface LeaseDocData {
  ref?: string
  regime: Regime | null
  lot?: Lot
  building?: Building
  owner?: Owner
  tenant: { civility?: string; firstName?: string; lastName?: string; birthDate?: string; birthPlace?: string; nationality?: string; docNumber?: string }
  start?: string
  months?: number
  rent?: number
  charges?: number
  deposit?: number
  paymentDay?: number
  indexation?: 'aucune' | 'annuelle'
  clauses: { id: string; title: string; body: string }[]
}

function A({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-1.5 font-sans text-[9.5px] font-semibold tracking-[0.14em] text-[#6b6a66] uppercase">
        Article {n} — {title}
      </h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  )
}

/** Champ du document : se met en surbrillance lorsqu'il change. */
function F({ v, empty = 'à compléter' }: { v?: ReactNode; empty?: string }) {
  const [flash, setFlash] = useState(false)
  const prev = useRef(v)
  useEffect(() => {
    if (prev.current !== v && v) {
      setFlash(true)
      const t = setTimeout(() => setFlash(false), 1200)
      prev.current = v
      return () => clearTimeout(t)
    }
    prev.current = v
  }, [v])
  if (v === undefined || v === null || v === '' || v === 0)
    return <span className="rounded-[3px] border border-dashed border-brass/50 bg-brass-soft px-1 font-sans text-[0.78em] text-brass">{empty}</span>
  return <span className={cn('rounded-[2px] px-[1px] font-medium text-[#1b1b1f]', flash ? 'field-flash' : 'bg-[rgba(168,131,74,0.08)]')}>{v}</span>
}

export function LeaseDocument({ d, className }: { d: LeaseDocData; className?: string }) {
  const end = d.start && d.months ? addMonths(d.start, d.months) : undefined
  const o = d.owner
  const t = d.tenant
  const tenantName = t.lastName ? `${t.civility ?? ''} ${t.firstName ?? ''} ${t.lastName.toUpperCase()}`.trim() : undefined
  return (
    <div className={cn('relative mx-auto w-full max-w-[640px] bg-paper font-serif text-[12.5px] leading-[1.65] text-[#2a2a2e] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_40px_-12px_rgba(0,0,0,0.18)] ring-1 ring-black/5', className)} style={{ aspectRatio: 'auto' }}>
      {/* filigrane */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <span className="-rotate-[28deg] font-sans text-[42px] font-semibold tracking-[0.2em] whitespace-nowrap text-black/[0.035]">MODÈLE FICTIF · DÉMO</span>
      </div>
      <div className="relative px-10 pt-10 pb-12 sm:px-14">
        <div className="flex items-start justify-between font-sans text-[9.5px] text-[#77756f]">
          <span>
            {AGENCY.legal}
            <br />
            {AGENCY.address}
          </span>
          <span className="text-right">
            Réf. {d.ref ?? 'BL-2026-—'}
            <br />
            Document généré par LocMate
          </span>
        </div>
        <div className="mt-8 text-center">
          <div className="font-sans text-[9.5px] font-semibold tracking-[0.22em] text-[#77756f] uppercase">Principauté de Monaco</div>
          <h2 className="mt-2 font-display text-[26px] leading-tight text-[#18181b]">Contrat de location</h2>
          <div className="mt-1 text-[12px] text-[#55534e] italic">Local à usage d’habitation</div>
          <div className="mt-3 inline-flex rounded-full border border-[#d9d3c6] px-3 py-0.5 font-sans text-[10px] font-medium text-[#55534e]">
            {d.regime === 'protege' ? 'Secteur protégé — régime de la loi n° 1.235' : d.regime === 'libre' ? 'Secteur libre' : 'Régime à sélectionner'}
          </div>
        </div>

        <A n={1} title="Désignation des parties">
          <p>
            <b className="font-sans text-[10px] tracking-wide text-[#77756f] uppercase">Le bailleur</b>
            <br />
            {o ? (
              o.kind === 'societe' ? (
                <>
                  <F v={o.name} />, représentée par <F v={o.representative} />, dont le siège est situé <F v={o.address} />.
                </>
              ) : (
                <>
                  <F v={o.name} />, de nationalité <F v={o.nationality.toLowerCase()} />, demeurant <F v={o.address} />.
                </>
              )
            ) : (
              <F />
            )}
            <br />
            Représenté par son mandataire, {AGENCY.legal}, en vertu d’un mandat de gestion.
          </p>
          <p>
            <b className="font-sans text-[10px] tracking-wide text-[#77756f] uppercase">Le preneur</b>
            <br />
            <F v={tenantName} />, né(e) le <F v={t.birthDate ? fmtDate(t.birthDate, 'long') : undefined} /> à <F v={t.birthPlace} />, de nationalité <F v={t.nationality?.toLowerCase()} />, titulaire de la pièce d’identité n° <F v={t.docNumber} />.
          </p>
        </A>

        <A n={2} title="Désignation des locaux">
          <p>
            Un appartement de type <F v={d.lot?.type.toLowerCase()} /> d’une surface d’environ <F v={d.lot ? `${d.lot.surface} m²` : undefined} />, situé au <F v={d.lot ? `${d.lot.floor}e étage` : undefined} /> de l’immeuble <F v={d.building?.name} />, <F v={d.building ? `${d.building.address}, 98000 Monaco` : undefined} />, lot n° <F v={d.lot?.number} />
            {d.lot && d.lot.annexes.length > 0 && (
              <>
                , avec ses annexes : <F v={d.lot.annexes.join(', ')} />
              </>
            )}
            .
          </p>
        </A>

        <A n={3} title="Durée">
          <p>
            Le présent bail est consenti pour une durée de <F v={d.months ? `${d.months} mois` : undefined} />, à compter du <F v={d.start ? fmtDate(d.start, 'long') : undefined} /> pour se terminer le <F v={end ? fmtDate(addMonths(end, 0), 'long') : undefined} />.
          </p>
          <p className="text-[11px] text-[#8a877f] italic">[Texte d’exemple — conditions de renouvellement et de congé à rédiger à partir du modèle validé.]</p>
        </A>

        <A n={4} title="Loyer et charges">
          <p>
            Le loyer mensuel est fixé à <F v={d.rent ? eur(d.rent) : undefined} /> {d.rent ? <span className="text-[#77756f] italic">({euroWords(d.rent)})</span> : null}, payable d’avance le <F v={d.paymentDay ? `${d.paymentDay}${d.paymentDay === 1 ? 'er' : ''}` : undefined} /> de chaque mois.
          </p>
          <p>
            Il est complété d’une provision mensuelle sur charges de <F v={d.charges ? eur(d.charges) : undefined} />, faisant l’objet d’une régularisation annuelle sur justificatifs.
          </p>
          {d.regime === 'libre' && (
            <p>
              Révision du loyer : <F v={d.indexation === 'annuelle' ? 'annuelle, selon l’indice défini au modèle' : d.indexation === 'aucune' ? 'aucune révision' : undefined} />.
            </p>
          )}
          {d.regime === 'protege' && <p className="text-[11px] text-[#8a877f] italic">[Secteur protégé : le montant et l’évolution du loyer suivent les règles propres à ce régime — paramètres à valider.]</p>}
        </A>

        <A n={5} title="Dépôt de garantie">
          <p>
            Le preneur verse ce jour un dépôt de garantie de <F v={d.deposit ? eur(d.deposit) : undefined} /> {d.deposit ? <span className="text-[#77756f] italic">({euroWords(d.deposit)})</span> : null}, non productif d’intérêts, restitué dans les conditions prévues au contrat.
          </p>
        </A>

        {d.clauses.length > 0 && (
          <A n={6} title="Conditions particulières">
            {d.clauses.map((c) => (
              <p key={c.id}>
                <span className="font-medium text-[#18181b]">{c.title}.</span> {c.body}
              </p>
            ))}
          </A>
        )}

        <div className="mt-10 grid grid-cols-2 gap-8 font-sans text-[10px] text-[#77756f]">
          <div>
            <div>Fait à Monaco, le ____________</div>
            <div className="mt-2">Le bailleur (ou son mandataire)</div>
            <div className="mt-6 h-px bg-[#d9d3c6]" />
          </div>
          <div>
            <div>&nbsp;</div>
            <div className="mt-2">Le preneur</div>
            <div className="mt-6 h-px bg-[#d9d3c6]" />
          </div>
        </div>
        <div className="mt-8 border-t border-[#e8e4db] pt-3 text-center font-sans text-[9px] text-[#9a978f]">Modèle de démonstration sans valeur juridique — les clauses définitives doivent être validées par un professionnel du droit monégasque.</div>
      </div>
    </div>
  )
}
