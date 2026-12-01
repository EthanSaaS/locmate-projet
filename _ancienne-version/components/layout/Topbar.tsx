import { AnimatePresence, motion } from 'motion/react'
import { Bell, ChevronRight, Menu, Moon, Search, Sun } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/store'
import { Button, Kbd, Tooltip, cn } from '../ui/primitives'
import { Popover } from '../ui/overlay'
import { NewMenu } from './NewMenu'
import { Sidebar } from './Sidebar'
import { useMetrics } from '../../lib/selectors'
import { eur } from '../../lib/format'

function useCrumbs() {
  const { pathname } = useLocation()
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const parts = pathname.split('/').filter(Boolean)
  const map: Record<string, string> = {
    patrimoine: 'Patrimoine',
    baux: 'Locations & baux',
    gestion: 'Gestion quotidienne',
    finances: 'Finances',
    loyers: 'Loyers & impayés',
    reversements: 'Commissions & reversements',
    comptabilite: 'Comptabilité mandant',
    proprietaires: 'Propriétaires',
    locataires: 'Locataires',
    documents: 'Documents',
    parametres: 'Paramètres',
    migration: 'Migration des données',
  }
  const crumbs: { label: string; to: string }[] = [{ label: 'Vue d’ensemble', to: '/' }]
  let acc = ''
  parts.forEach((p, i) => {
    acc += '/' + p
    if (map[p]) crumbs.push({ label: map[p], to: p === 'finances' ? '/finances/loyers' : acc })
    else if (parts[i - 1] === 'patrimoine') {
      const l = lots.find((x) => x.id === p)
      const b = buildings.find((x) => x.id === l?.buildingId)
      if (l && b) {
        crumbs.push({ label: b.name, to: `/patrimoine?immeuble=${b.id}` })
        crumbs.push({ label: `Lot ${l.number}`, to: acc })
      }
    } else if (parts[i - 1] === 'proprietaires') {
      const o = owners.find((x) => x.id === p)
      if (o) crumbs.push({ label: o.name, to: acc })
    }
  })
  return pathname === '/' ? [crumbs[0]] : crumbs
}

export function Topbar() {
  const crumbs = useCrumbs()
  const setCmdOpen = useStore((s) => s.setCmdOpen)
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const [mobileNav, setMobileNav] = useState(false)
  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-3 border-b border-line bg-bg/85 px-4 backdrop-blur-md md:px-5">
      <button onClick={() => setMobileNav(true)} className="-ml-1 flex h-8 w-8 items-center justify-center rounded-md text-ink-2 hover:bg-sunken md:hidden">
        <Menu size={16} />
      </button>
      <nav className="flex min-w-0 flex-1 items-center gap-1 text-[13px]">
        {crumbs.map((c, i) => (
          <Fragment key={c.to + i}>
            {i > 0 && <ChevronRight size={13} className="shrink-0 text-ink-4" />}
            <Link to={c.to} className={cn('truncate rounded px-1 py-0.5 transition-colors', i === crumbs.length - 1 ? 'font-medium text-ink' : 'hidden text-ink-3 hover:text-ink sm:inline')}>
              {c.label}
            </Link>
          </Fragment>
        ))}
      </nav>

      <button onClick={() => setCmdOpen(true)} className="group hidden h-8 w-[300px] items-center gap-2 rounded-[8px] border border-line bg-surface px-2.5 text-[12.5px] text-ink-3 shadow-sm transition hover:border-line-strong lg:flex">
        <Search size={13.5} />
        <span className="flex-1 truncate text-left whitespace-nowrap">Rechercher un bien, un locataire…</span>
        <Kbd>⌘K</Kbd>
      </button>
      <button onClick={() => setCmdOpen(true)} className="flex h-8 w-8 items-center justify-center rounded-md text-ink-2 hover:bg-sunken lg:hidden">
        <Search size={15} />
      </button>

      <NewMenu />
      <Notifications />
      <Tooltip content={theme === 'dark' ? 'Thème clair' : 'Thème sombre'} side="bottom">
        <button onClick={toggleTheme} className="hidden h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink sm:flex">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </Tooltip>
      <span className="hidden items-center gap-1.5 rounded-full border border-dashed border-brass/40 px-2 py-0.5 text-[11px] font-medium text-brass xl:inline-flex">Démo · données fictives</span>

      <AnimatePresence>
        {mobileNav && (
          <div className="fixed inset-0 z-[80] md:hidden">
            <motion.div className="absolute inset-0 bg-ink/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNav(false)} />
            <motion.div className="absolute inset-y-0 left-0 shadow-lg" initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: 'spring', stiffness: 400, damping: 40 }}>
              <Sidebar mobile onNavigate={() => setMobileNav(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  )
}

function Notifications() {
  const m = useMetrics()
  const nav = useNavigate()
  const items = [
    { tone: 'bg-danger', title: `${m.lateTenants.length} loyers en retard détectés`, body: `Montant total impayé : ${eur(m.unpaid)}`, time: '07:15', to: '/finances/loyers?filtre=retard' },
    { tone: 'bg-accent', title: '3 règlements rapprochés automatiquement', body: 'Relevé bancaire du 15 octobre', time: '07:02', to: '/finances/loyers?filtre=paye' },
    { tone: 'bg-brass', title: `${m.toValidate.length} baux en attente de validation`, body: 'Préparés par Hugo Fabre', time: 'Hier', to: '/baux?onglet=brouillon' },
    { tone: 'bg-warn', title: 'Attestation d’assurance expirée', body: 'Villa Aurore · Lot 3B', time: 'Lun.', to: '/gestion' },
  ]
  return (
    <Popover
      align="right"
      width={340}
      trigger={({ toggle, open }) => (
        <button onClick={toggle} className={cn('relative flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink', open && 'bg-sunken text-ink')}>
          <Bell size={15} />
          <span className="absolute top-[7px] right-[8px] h-[7px] w-[7px] rounded-full border-[1.5px] border-bg bg-danger" />
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2">
            <span className="text-[13px] font-semibold">Notifications</span>
            <span className="text-[11.5px] text-ink-3">Aujourd’hui</span>
          </div>
          {items.map((n, i) => (
            <button key={i} onClick={() => (close(), nav(n.to))} className="flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-sunken">
              <span className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', n.tone)} />
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-medium text-ink">{n.title}</span>
                <span className="block text-[11.5px] text-ink-3">{n.body}</span>
              </span>
              <span className="text-[11px] text-ink-4">{n.time}</span>
            </button>
          ))}
        </div>
      )}
    </Popover>
  )
}
