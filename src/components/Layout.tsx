import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  CircleHelp,
  Database,
  FileText,
  FolderTree,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ScrollText,
  Trash2,
  X,
} from 'lucide-react'
import { db } from '@/lib/db'
import { cn, initials } from '@/lib/utils'

interface NavItem {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end?: boolean
  badge?: string
}

const navigation: Array<{ section: string; items: NavItem[] }> = [
  {
    section: 'Operación',
    items: [
      { to: '/', label: 'Panel de control', icon: LayoutDashboard, end: true },
      { to: '/documentos', label: 'Documentos', icon: FileText },
      { to: '/categorias', label: 'Categorías', icon: FolderTree },
    ],
  },
  {
    section: 'Control',
    items: [
      { to: '/papelera', label: 'Papelera', icon: Trash2, badge: 'trash' },
      { to: '/auditoria', label: 'Auditoría', icon: ScrollText },
    ],
  },
  {
    section: 'Sistema',
    items: [
      { to: '/configuracion', label: 'Configuración', icon: Settings },
      { to: '/ayuda', label: 'Guía rápida', icon: CircleHelp },
    ],
  },
]

const titles: Array<[string, string, string]> = [
  ['/', 'Panel de control', 'Resumen operativo del archivo digital'],
  ['/documentos/nuevo', 'Nuevo documento', 'Registro de un documento con metadatos dinámicos'],
  ['/documentos', 'Documentos', 'Consulta, filtrado y gestión del acervo documental'],
  ['/categorias', 'Categorías', 'Esquemas de metadatos dinámicos por tipo documental'],
  ['/papelera', 'Papelera', 'Documentos con borrado lógico y restauración'],
  ['/auditoria', 'Auditoría', 'Trazabilidad completa de las operaciones'],
  ['/configuracion', 'Configuración', 'Parámetros del sistema y respaldos'],
  ['/ayuda', 'Guía rápida', 'Cómo operar SIGED en cinco pasos'],
]

function resolveTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith('/documentos/') && pathname !== '/documentos/nuevo') {
    return { title: 'Detalle del documento', subtitle: 'Metadatos, archivo y trazabilidad' }
  }
  if (pathname.startsWith('/documentos/') && pathname.endsWith('/editar')) {
    return { title: 'Editar documento', subtitle: 'Actualización de metadatos y archivo' }
  }
  const match = titles.find(([path]) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path),
  )
  return match
    ? { title: match[1], subtitle: match[2] }
    : { title: 'SIGED', subtitle: 'Gestión documental offline-first' }
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const data = useLiveQuery(async () => {
    const settings = await db.settings.toArray()
    const trash = await db.documents.where('status').equals('deleted').count()
    const map = Object.fromEntries(settings.map((row) => [row.key, row.value]))
    return {
      operator: map.operator ?? 'Operador',
      institution: map.institution ?? 'Institución',
      trash,
    }
  }, [])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-cyan shadow-lg shadow-brand/25">
          <ShieldCheck className="size-5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[1.05rem] font-bold leading-none tracking-tight text-white">
            SIGED
          </p>
          <p className="mt-1 truncate text-[0.6rem] font-medium uppercase tracking-[0.12em] text-slate-400">
            Archivo digital
          </p>
        </div>
        <span className="ml-auto rounded-md bg-white/10 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-cyan">
          Demo
        </span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {navigation.map((group) => (
          <div key={group.section}>
            <p className="px-3 pb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
              {group.section}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn('nav-link', isActive && 'active')
                    }
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge === 'trash' && (data?.trash ?? 0) > 0 ? (
                      <span className="rounded-full bg-red-500/15 px-1.5 py-0.5 text-[0.65rem] font-bold text-red-300">
                        {data?.trash}
                      </span>
                    ) : null}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="rounded-xl bg-white/[0.04] p-3">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan/80 to-brand text-[0.7rem] font-bold text-white">
              {initials(data?.operator ?? 'Operador')}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {data?.operator ?? 'Operador'}
              </p>
              <p className="truncate text-[0.65rem] text-slate-400">
                {data?.institution ?? 'Institución'}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[0.62rem] font-medium text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Persistencia local activa
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { title, subtitle } = resolveTitle(location.pathname)
  const isFormRoute =
    location.pathname === '/documentos/nuevo' || location.pathname.endsWith('/editar')

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const value = query.trim()
    navigate(value ? `/documentos?q=${encodeURIComponent(value)}` : '/documentos')
  }

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] bg-ink lg:block">
        <SidebarContent />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <aside className="fade-in absolute inset-y-0 left-0 w-[280px] bg-ink shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="size-4" />
            </button>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="btn btn-ghost btn-icon lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="size-5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{title}</p>
              <p className="hidden truncate text-[0.7rem] text-muted sm:block">{subtitle}</p>
            </div>

            <form onSubmit={submitSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="input h-10 w-60 pl-9 pr-14 text-[0.82rem]"
                placeholder="Buscar documento…"
                aria-label="Búsqueda global"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[0.62rem] text-muted">
                Enter
              </kbd>
            </form>

            <NavLink
              to="/documentos/nuevo"
              className={cn('btn btn-primary btn-sm sm:h-10 sm:px-4', isFormRoute && 'invisible')}
              aria-hidden={isFormRoute}
              tabIndex={isFormRoute ? -1 : 0}
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">Nuevo documento</span>
            </NavLink>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 pb-8 pt-2 text-[0.7rem] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5">
            <Database className="size-3.5" />
            SIGED v1.0 · Datos almacenados en este dispositivo (IndexedDB)
          </span>
          <span>Proyecto de portafolio · Jonneider Almeida</span>
        </footer>
      </div>
    </div>
  )
}
