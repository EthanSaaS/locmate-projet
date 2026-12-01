import { Command } from 'cmdk'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Building2, CornerDownLeft, FileSignature, KeyRound, Moon, Receipt, Scale, Search, Sparkles, User, Smartphone, Gauge, ListChecks, FolderClosed, Settings2 } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/store'
import { eur } from '../../lib/format'
import { lotStatusMeta } from '../../lib/status'
import { Badge, Kbd } from '../ui/primitives'

export function CommandPalette() {
  const open = useStore((s) => s.cmdOpen)
  const setOpen = useStore((s) => s.setCmdOpen)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const tenants = useStore((s) => s.tenants)
  const leases = useStore((s) => s.leases)
  const openTenant = useStore((s) => s.openTenant)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const nav = useNavigate()

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useStore.getState().cmdOpen)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const go = (fn: () => void) => {
    setOpen(false)
    setTimeout(fn, 10)
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-ink/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} onClick={() => setOpen(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.98, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.985 }} transition={{ type: 'spring', stiffness: 600, damping: 40 }} className="relative w-full max-w-[640px]">
            <Command
              loop
              className="overflow-hidden rounded-xl border border-line bg-surface shadow-lg"
              onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
              filter={(value, search, keywords) => {
                const hay = (value + ' ' + (keywords ?? []).join(' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
                const q = search.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
                return q.split(/\s+/).every((w) => hay.includes(w)) ? 1 : 0
              }}
            >
              <div className="flex items-center gap-2.5 border-b border-line px-4">
                <Search size={15} className="text-ink-3" />
                <Command.Input autoFocus placeholder="Rechercher un bien, un propriétaire, un locataire, un bail, une action…" className="h-12 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink-4" />
                <Kbd>Échap</Kbd>
              </div>
              <Command.List className="max-h-[420px] overflow-y-auto p-1.5">
                <Command.Empty className="px-4 py-10 text-center text-[13px] text-ink-3">Aucun résultat.</Command.Empty>

                <Command.Group heading="Actions rapides">
                  <Row icon={<FileSignature size={14} />} value="Créer un bail" keywords={['nouveau', 'contrat']} hint="Assistant" onSelect={() => go(() => nav('/baux/nouveau'))} />
                  <Row icon={<Receipt size={14} />} value="Préparer les relances d’impayés" keywords={['retard', 'relance']} onSelect={() => go(() => nav('/finances/loyers?filtre=retard'))} />
                  <Row icon={<Scale size={14} />} value="Préparer les virements propriétaires" keywords={['reversement', 'sepa']} onSelect={() => go(() => nav('/finances/reversements'))} />
                  <Row icon={<Sparkles size={14} />} value="Importer des données depuis LOCKimmo" keywords={['migration', 'import', 'csv', 'excel']} onSelect={() => go(() => nav('/parametres/migration'))} />
                  <Row icon={<Moon size={14} />} value="Basculer le thème clair / sombre" keywords={['dark', 'theme']} onSelect={() => go(toggleTheme)} />
                </Command.Group>

                <Command.Group heading="Navigation">
                  {[
                    ['Vue d’ensemble', '/', <Gauge size={14} />],
                    ['Patrimoine', '/patrimoine', <Building2 size={14} />],
                    ['Locations & baux', '/baux', <FileSignature size={14} />],
                    ['Gestion quotidienne', '/gestion', <ListChecks size={14} />],
                    ['Loyers & impayés', '/finances/loyers', <Receipt size={14} />],
                    ['Commissions & reversements', '/finances/reversements', <Scale size={14} />],
                    ['Propriétaires', '/proprietaires', <KeyRound size={14} />],
                    ['Locataires', '/locataires', <User size={14} />],
                    ['Documents', '/documents', <FolderClosed size={14} />],
                    ['Espace propriétaire (aperçu mobile)', '/portail/o1', <Smartphone size={14} />],
                    ['Paramètres', '/parametres', <Settings2 size={14} />],
                  ].map(([label, to, icon]) => (
                    <Row key={to as string} icon={icon as ReactNode} value={`Aller à ${label}`} onSelect={() => go(() => nav(to as string))} />
                  ))}
                </Command.Group>

                <Command.Group heading="Biens">
                  {lots.map((l) => {
                    const b = buildings.find((x) => x.id === l.buildingId)!
                    const t = tenants.find((x) => x.id === l.tenantId)
                    return (
                      <Row
                        key={l.id}
                        icon={<Building2 size={14} />}
                        value={`${b.name} — Lot ${l.number}`}
                        keywords={[b.quartier, b.address, l.type, t?.lastName ?? '', l.id]}
                        sub={`${l.type} · ${l.surface} m² · ${eur(l.rent)}${t ? ' · ' + t.lastName : ''}`}
                        right={<Badge tone={lotStatusMeta[l.status].tone} dot>{lotStatusMeta[l.status].label}</Badge>}
                        onSelect={() => go(() => nav(`/patrimoine/${l.id}`))}
                      />
                    )
                  })}
                </Command.Group>

                <Command.Group heading="Propriétaires">
                  {owners.map((o) => (
                    <Row key={o.id} icon={<KeyRound size={14} />} value={o.name} keywords={[o.representative ?? '', o.email]} sub={`${lots.filter((l) => l.ownerId === o.id).length} lots`} onSelect={() => go(() => nav(`/proprietaires/${o.id}`))} />
                  ))}
                </Command.Group>

                <Command.Group heading="Locataires">
                  {tenants
                    .filter((t) => t.lotId)
                    .map((t) => {
                      const l = lots.find((x) => x.id === t.lotId)
                      const b = buildings.find((x) => x.id === l?.buildingId)
                      return <Row key={t.id} icon={<User size={14} />} value={`${t.civility} ${t.firstName} ${t.lastName}`} keywords={[t.email]} sub={b ? `${b.name} · Lot ${l!.number}` : ''} onSelect={() => go(() => openTenant(t.id))} />
                    })}
                </Command.Group>

                <Command.Group heading="Baux">
                  {leases.map((l) => {
                    const t = tenants.find((x) => x.id === l.tenantId)
                    return <Row key={l.id} icon={<FileSignature size={14} />} value={`Bail ${l.ref}`} keywords={[t?.lastName ?? '', l.lotId]} sub={t ? `${t.firstName} ${t.lastName}` : ''} onSelect={() => go(() => nav(`/patrimoine/${l.lotId}?onglet=bail`))} />
                  })}
                </Command.Group>
              </Command.List>
              <div className="flex items-center gap-4 border-t border-line bg-surface-2 px-4 py-2 text-[11.5px] text-ink-3">
                <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> naviguer</span>
                <span className="flex items-center gap-1.5"><Kbd><CornerDownLeft size={10} /></Kbd> ouvrir</span>
                <span className="ml-auto">Recherche dans {lots.length} lots, {owners.length} propriétaires, {leases.length} baux</span>
              </div>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function Row({ icon, value, sub, right, hint, keywords, onSelect }: { icon: ReactNode; value: string; sub?: string; right?: ReactNode; hint?: string; keywords?: string[]; onSelect: () => void }) {
  return (
    <Command.Item value={value} keywords={keywords} onSelect={onSelect} className="group flex h-10 cursor-pointer items-center gap-3 rounded-[7px] px-2.5 text-[13px] text-ink">
      <span className="text-ink-3">{icon}</span>
      <span className="min-w-0 flex-1 truncate">
        {value}
        {sub && <span className="ml-2 text-[12px] text-ink-3">{sub}</span>}
      </span>
      {right}
      {hint && <span className="text-[11.5px] text-ink-3">{hint}</span>}
      <ArrowRight size={13} className="text-ink-4 opacity-0 group-data-[selected=true]:opacity-100" />
    </Command.Item>
  )
}
