import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  Headset,
  UserPlus,
  LogOut,
  ChevronDown,
  X,
  ClipboardList,
  UtensilsCrossed,
  PlayCircle,
  LifeBuoy,
  type LucideIcon,
} from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '@/context/AuthContext'
import { useInstance } from '@/context/InstanceContext'
import LogoWsantos from '@/components/LogoWsantos'
import { SUPORTE_WHATSAPP_LINK } from '@/lib/onboarding'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  adminOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/tutorial', label: 'Tutorial', icon: PlayCircle },
  { to: '/app/contatos', label: 'Contatos', icon: Users },
  { to: '/app/agendamentos', label: 'Agendamentos', icon: CalendarDays },
  { to: '/app/estatisticas', label: 'Estatísticas', icon: BarChart3 },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings },
  { to: '/app/atendimentos', label: 'Atendimentos', icon: Headset },
  { to: '/app/clientes/novo', label: 'Cadastrar Cliente', icon: UserPlus, adminOnly: true },
]

// Vertical de pedidos (restaurante/marmitaria): troca Contatos/Agendamentos por Pedidos/Cardápio
// e esconde Estatísticas (só tem métricas de agendamento).
const NAV_ITEMS_PEDIDOS: NavItem[] = NAV_ITEMS.flatMap((item) => {
  if (item.to === '/app/contatos') {
    return [{ to: '/app/pedidos', label: 'Pedidos', icon: ClipboardList }]
  }
  if (item.to === '/app/agendamentos') {
    return [{ to: '/app/cardapio', label: 'Cardápio', icon: UtensilsCrossed }]
  }
  if (item.to === '/app/estatisticas') {
    return []
  }
  return [item]
})

interface SidebarProps {
  mobileOpen: boolean
  onClose: () => void
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { signOut, user, role } = useAuth()
  const { instances, instanceId } = useInstance()
  const tipoNegocio = instances.find((i) => i.instance_id === instanceId)?.tipo_negocio
  const navItems = tipoNegocio === 'pedidos' ? NAV_ITEMS_PEDIDOS : NAV_ITEMS
  const visibleNavItems = navItems.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-dark transition-transform duration-200 lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between gap-2 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <LogoWsantos size="sm" showText={false} onDarkBackground textClassName="text-white" />
            <span className="text-base font-bold leading-none text-white">wsantos</span>
          </div>
          <button
            className="rounded-md p-1 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={onClose}
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {visibleNavItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-brand-primary/15 text-brand-secondary'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-3 py-4">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5" title={user?.email ?? undefined}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary/20 text-sm font-semibold text-brand-secondary">
              {(user?.email ?? 'A').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.email ?? 'Usuário'}</p>
              <p className="truncate text-xs text-white/50">
                {role === 'admin' ? 'Administrador' : 'Cliente'}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 text-white/40" />
          </div>

          <a
            href={SUPORTE_WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-white/5 hover:text-white"
          >
            <LifeBuoy className="h-4 w-4" />
            Falar com o suporte
          </a>

          <button
            onClick={signOut}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </aside>
    </>
  )
}
