import { motion } from 'motion/react'
import {
  Building2,
  ChevronsUpDown,
  FileSignature,
  FolderClosed,
  Gauge,
  KeyRound,
  ListChecks,
  PanelLeft,
  Receipt,
  Scale,
  Settings2,
  Smartphone,
  Users,
  Wallet,
  Sparkles,
  BookOpen,
  ArrowLeftRight,
} from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AGENCY } from '../../data/seed'
import { useMetrics } from '../../lib/selectors'
import { useStore } from '../../store/store'
import { Avatar, cn, Tooltip } from '../ui/primitives'
import { Logo, Wordmark } from '../ui/illustrations'
import { Popover, MenuItem } from '../ui/overlay'
import type { ReactNode } from 'react'

interface Item {
  to: string
  label: string
  icon: ReactNode
  badge?: number
  badgeTone?: 'danger' | 'neutral'
  children?: Item[]
  end?: boolean
}

export function Sidebar({ mobile, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const m = useMetrics()
  const collapsed = useStore((s) => s.sidebarCollapsed) && !mobile
  const toggle = useStore((s) => s.toggleSidebar)
  const automations = useStore((s) => s.automations)
  const nav = useNavigate()
  const loc = useLocation()
  const ic = 15
  const items: Item[] = [
    { to: '/', label: 'Vue d’ensemble', icon: <Gauge size={ic} />, end: true },
    { to: '/patrimoine', label: 'Patrimoine', icon: <Building2 size={ic} /> },
    { to: '/baux', label: 'Locations & baux', icon: <FileSignature size={ic} />, badge: m.toValidate.length || undefined },
    { to: '/gestion', label: 'Gestion quotidienne', icon: <ListChecks size={ic} />, badge: m.openOps.filter((o) => o.status === 'a_traiter').length },
    {
      to: '/finances',
      label: 'Finances & comptabilité',
      icon: <Wallet size={ic} />,
      children: [
        { to: '/finances/loyers', label: 'Loyers & impayés', icon: <Receipt size={13} />, badge: m.lateTenants.length, badgeTone: 'danger' },
        { to: '/finances/reversements', label: 'Commissions & reversements', icon: <ArrowLeftRight size={13} />, badge: m.readyVirements },
        { to: '/finances/comptabilite', label: 'Comptabilité mandant', icon: <BookOpen size={13} /> },
      ],
    },
    { to: '/proprietaires', label: 'Propriétaires', icon: <KeyRound size={ic} /> },
    { to: '/locataires', label: 'Locataires', icon: <Users size={ic} /> },
    { to: '/documents', label: 'Documents', icon: <FolderClosed size={ic} /> },
  ]
  const activeAutos = automations.filter((a) => a.enabled).length

  return (
    <motion.aside
      animate={{ width: collapsed && !mobile ? 60 : 248 }}
      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
      className={cn('relative z-20 h-full shrink-0 flex-col border-r border-line bg-bg', mobile ? 'flex' : 'hidden md:flex')}
      onClick={(e) => mobile && (e.target as HTMLElement).closest('a') && onNavigate?.()}
    >
      {/* Agence */}
      <div className="flex h-12 items-center gap-2 px-3">
        <Popover
          width={256}
          trigger={({ toggle: t }) => (
            <button onClick={t} className={cn('flex h-10 min-w-0 items-center gap-2 rounded-md px-1.5 transition-colors hover:bg-sunken', collapsed ? 'w-9' : 'flex-1')}>
              <Logo size={26} />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1 text-left leading-tight">
                    <Wordmark className="block text-[13.5px]" />
                    <span className="block truncate text-[11px] text-ink-3">{AGENCY.name}</span>
                  </span>
                  <ChevronsUpDown size={13} className="text-ink-3" />
                </>
              )}
            </button>
          )}
        >
          {(close) => (
            <div>
              <div className="px-2 pt-1.5 pb-2">
                <div className="text-[12.5px] font-medium">{AGENCY.legal}</div>
                <div className="text-[11.5px] text-ink-3">{AGENCY.address}</div>
              </div>
              <div className="my-1 h-px bg-line" />
              <MenuItem icon={<Settings2 size={14} />} onClick={() => (close(), nav('/parametres'))}>
                Paramètres de l’agence
              </MenuItem>
              <MenuItem icon={<Users size={14} />} onClick={() => (close(), nav('/parametres?tab=equipe'))}>
                Équipe · {AGENCY.team.length} membres
              </MenuItem>
              <div className="my-1 h-px bg-line" />
              <div className="px-2 py-1.5 text-[11px] text-ink-3">LocMate · Offre Agence Premium (démo)</div>
            </div>
          )}
        </Popover>
        {!collapsed && (
          <Tooltip content="Réduire le menu" side="bottom">
            <button onClick={toggle} className="flex h-7 w-7 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink">
              <PanelLeft size={14} />
            </button>
          </Tooltip>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pt-2">
        <ul className="space-y-[1px]">
          {items.map((it) => (
            <li key={it.to}>
              {it.children ? (
                <>
                  <NavRow item={it} collapsed={collapsed} active={loc.pathname.startsWith(it.to)} asGroup onClick={() => nav(it.children![0].to)} />
                  {!collapsed && (
                    <ul className="relative mt-[1px] mb-1 ml-[18px] space-y-[1px] border-l border-line pl-2">
                      {it.children.map((c) => (
                        <li key={c.to}>
                          <NavRow item={c} collapsed={false} small />
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <NavRow item={it} collapsed={collapsed} />
              )}
            </li>
          ))}
        </ul>

        {!collapsed && (
          <div className="mt-6">
            <div className="px-2 pb-1.5 text-[11px] font-medium tracking-[0.04em] text-ink-3 uppercase">Aperçus</div>
            <NavRow item={{ to: '/portail/o1', label: 'Espace propriétaire', icon: <Smartphone size={ic} /> }} collapsed={false} />
            <NavRow item={{ to: '/parametres/migration', label: 'Migration LOCKimmo', icon: <Sparkles size={ic} /> }} collapsed={false} />
          </div>
        )}
      </nav>

      {/* Moteur d'automatisation */}
      <div className="px-2.5 pb-2">
        {!collapsed ? (
          <button onClick={() => nav('/parametres?tab=automatisations')} className="group mb-2 w-full rounded-lg border border-line bg-surface p-2.5 text-left shadow-sm transition hover:border-line-strong">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              <span className="text-[12px] font-medium">Moteur actif</span>
              <span className="num ml-auto text-[11px] text-ink-3">{activeAutos}/{automations.length}</span>
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-ink-3">3 règlements rapprochés et 4 relances préparées ce matin.</p>
          </button>
        ) : null}
        <NavRow item={{ to: '/parametres', label: 'Paramètres', icon: <Settings2 size={ic} />, end: true }} collapsed={collapsed} />
        <div className={cn('mt-1 flex items-center gap-2 rounded-md px-1.5 py-1.5', collapsed && 'justify-center')}>
          <Avatar name="Camille Rinaldi" hue={188} size={24} />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12.5px] font-medium">Camille Rinaldi</div>
              <div className="truncate text-[11px] text-ink-3">Directrice</div>
            </div>
          )}
          {collapsed && null}
        </div>
        {collapsed && (
          <button onClick={toggle} className="mt-1 flex h-8 w-full items-center justify-center rounded-md text-ink-3 hover:bg-sunken">
            <PanelLeft size={14} />
          </button>
        )}
      </div>
    </motion.aside>
  )
}

function NavRow({ item, collapsed, small, asGroup, active, onClick }: { item: Item; collapsed: boolean; small?: boolean; asGroup?: boolean; active?: boolean; onClick?: () => void }) {
  const content = (isActive: boolean) => (
    <span
      className={cn(
        'group relative flex items-center gap-2.5 rounded-[7px] px-2 transition-colors',
        small ? 'h-7 text-[12.5px]' : 'h-8 text-[13px]',
        isActive && !asGroup ? 'bg-surface font-medium text-ink shadow-sm ring-1 ring-line' : 'text-ink-2 hover:bg-sunken hover:text-ink',
        asGroup && isActive && 'text-ink',
        collapsed && 'justify-center px-0',
      )}
    >
      <span className={cn('shrink-0', isActive ? 'text-ink' : 'text-ink-3 group-hover:text-ink-2')}>{item.icon}</span>
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      {!collapsed && !!item.badge && (
        <span className={cn('num rounded-[4px] px-1.5 text-[10.5px] leading-[17px] font-medium', item.badgeTone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-sunken text-ink-3 ring-1 ring-line')}>{item.badge}</span>
      )}
      {collapsed && !!item.badge && <span className="absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full bg-danger" />}
    </span>
  )
  if (asGroup)
    return (
      <button onClick={onClick} className="block w-full text-left" title={collapsed ? item.label : undefined}>
        {content(!!active)}
      </button>
    )
  return (
    <NavLink to={item.to} end={item.end} title={collapsed ? item.label : undefined}>
      {({ isActive }) => content(isActive)}
    </NavLink>
  )
}
