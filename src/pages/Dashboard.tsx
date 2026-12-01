import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Download,
  FilePlus2,
  FileText,
  FolderTree,
  HardDrive,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { db } from '@/lib/db'
import { documentsToCSV, downloadBackup } from '@/lib/backup'
import { formatBytes, formatDate, relativeTime, downloadBlob } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Badge, Card, PageHeader } from '@/components/ui'
import type { AuditAction } from '@/lib/types'

const auditMeta: Record<AuditAction, { icon: LucideIcon; tone: string }> = {
  create: { icon: FilePlus2, tone: 'bg-blue-50 text-brand' },
  update: { icon: Pencil, tone: 'bg-amber-50 text-warn' },
  soft_delete: { icon: Trash2, tone: 'bg-red-50 text-danger' },
  restore: { icon: RotateCcw, tone: 'bg-emerald-50 text-ok' },
  purge: { icon: Trash2, tone: 'bg-red-50 text-danger' },
  import: { icon: Upload, tone: 'bg-violet-50 text-violet-600' },
  export: { icon: Download, tone: 'bg-sky-50 text-sky-600' },
  seed: { icon: Database, tone: 'bg-slate-100 text-slate-600' },
  reset: { icon: RefreshCw, tone: 'bg-slate-100 text-slate-600' },
  category_create: { icon: FolderTree, tone: 'bg-violet-50 text-violet-600' },
  category_update: { icon: FolderTree, tone: 'bg-amber-50 text-warn' },
  category_delete: { icon: FolderTree, tone: 'bg-red-50 text-danger' },
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
  tone: string
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-muted">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-ink">{value}</p>
          <p className="mt-1 text-xs text-muted">{hint}</p>
        </div>
        <div className={`grid size-10 place-items-center rounded-xl ${tone}`}>
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const toast = useToast((state) => state.push)
  const data = useLiveQuery(async () => {
    const [documents, categories, audit, settings] = await Promise.all([
      db.documents.toArray(),
      db.categories.toArray(),
      db.audit.orderBy('at').reverse().limit(8).toArray(),
      db.settings.toArray(),
    ])
    return {
      documents,
      categories,
      audit,
      settings: Object.fromEntries(settings.map((row) => [row.key, row.value])),
    }
  }, [])

  const stats = useMemo(() => {
    const documents = data?.documents ?? []
    const active = documents.filter((document) => document.status === 'active')
    const deleted = documents.filter((document) => document.status === 'deleted')
    const bytes = documents.reduce((total, document) => total + document.size, 0)
    const byCategory = (data?.categories ?? []).map((category) => ({
      ...category,
      count: active.filter((document) => document.categoryId === category.id).length,
    }))
    return { active, deleted, bytes, byCategory }
  }, [data])

  const exportCsv = async () => {
    if (!data) return
    const csv = documentsToCSV(data.documents, data.categories)
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'siged-documentos.csv')
    toast('Se exportó el inventario documental en CSV.')
  }

  const backup = async () => {
    try {
      const fileName = await downloadBackup()
      toast(`Respaldo generado: ${fileName}`)
    } catch {
      toast('No se pudo generar el respaldo.', 'error')
    }
  }

  const maxCategory = Math.max(1, ...stats.byCategory.map((category) => category.count))

  return (
    <div className="fade-in">
      <PageHeader
        title="Panel de control"
        subtitle={`${data?.settings.institution ?? 'Institución'} · ${
          data?.settings.operator ?? 'Operador'
        }`}
        actions={
          <>
            <button type="button" className="btn btn-outline" onClick={backup}>
              <Download className="size-4" />
              Respaldar
            </button>
            <Link to="/documentos/nuevo" className="btn btn-primary">
              <Plus className="size-4" />
              Nuevo documento
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Documentos activos"
          value={stats.active.length}
          hint={`${data?.documents.length ?? 0} registrados en total`}
          icon={FileText}
          tone="bg-blue-50 text-brand"
        />
        <StatCard
          label="Categorías"
          value={data?.categories.length ?? 0}
          hint="Esquemas de metadatos dinámicos"
          icon={FolderTree}
          tone="bg-violet-50 text-violet-600"
        />
        <StatCard
          label="En papelera"
          value={stats.deleted.length}
          hint="Recuperables con borrado lógico"
          icon={Trash2}
          tone="bg-red-50 text-danger"
        />
        <StatCard
          label="Almacenamiento"
          value={formatBytes(stats.bytes)}
          hint="Archivos en este dispositivo"
          icon={HardDrive}
          tone="bg-emerald-50 text-ok"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-semibold text-ink">Actividad reciente</h2>
              <p className="text-xs text-muted">Últimas operaciones registradas en la auditoría</p>
            </div>
            <Link
              to="/auditoria"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Ver todo <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-line">
            {(data?.audit ?? []).map((entry) => {
              const meta = auditMeta[entry.action]
              const Icon = meta.icon
              return (
                <div key={entry.id} className="flex items-start gap-3 px-5 py-3.5">
                  <div className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta.tone}`}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug text-slate-700">{entry.detail}</p>
                    <p className="mt-0.5 text-[0.7rem] text-muted">
                      {entry.actor} · {relativeTime(entry.at)}
                    </p>
                  </div>
                </div>
              )
            })}
            {data && data.audit.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">Sin actividad registrada.</p>
            ) : null}
          </div>
        </Card>

        <Card className="flex flex-col">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Estado del protocolo</h2>
            <p className="text-xs text-muted">Verificación de la persistencia offline</p>
          </div>
          <div className="flex-1 space-y-4 px-5 py-4">
            {[
              {
                label: 'Persistencia offline',
                value: 'IndexedDB local',
                ok: true,
              },
              {
                label: 'Índice de búsqueda',
                value: `${stats.active.length} documentos`,
                ok: true,
              },
              {
                label: 'Borrado lógico',
                value: `${stats.deleted.length} recuperables`,
                ok: true,
              },
              {
                label: 'Último respaldo',
                value: data?.settings.lastBackupAt
                  ? formatDate(data.settings.lastBackupAt)
                  : 'Pendiente',
                ok: Boolean(data?.settings.lastBackupAt),
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {row.ok ? (
                    <CheckCircle2 className="size-4 text-ok" />
                  ) : (
                    <ShieldCheck className="size-4 text-warn" />
                  )}
                  <span className="text-sm text-slate-600">{row.label}</span>
                </div>
                <Badge tone={row.ok ? 'ok' : 'warn'}>{row.value}</Badge>
              </div>
            ))}
          </div>
          <div className="border-t border-line p-4">
            <p className="mb-3 rounded-lg bg-surface px-3 py-2 text-[0.68rem] leading-relaxed text-slate-500">
              Los datos permanecen en este equipo. Genera un respaldo periódico para proteger la
              información ante fallas del hardware.
            </p>
            <button type="button" className="btn btn-outline w-full" onClick={backup}>
              <Download className="size-4" />
              Generar respaldo ahora
            </button>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-semibold text-ink">Distribución por categoría</h2>
              <p className="text-xs text-muted">Documentos activos agrupados por tipo documental</p>
            </div>
            <Link
              to="/categorias"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Gestionar <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-3.5 px-5 py-4">
            {stats.byCategory.map((category) => (
              <div key={category.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </span>
                  <span className="text-xs font-semibold text-muted">{category.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(4, (category.count / maxCategory) * 100)}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Acciones rápidas</h2>
            <p className="text-xs text-muted">Atajos de operación frecuente</p>
          </div>
          <div className="space-y-2 p-4">
            <Link
              to="/documentos/nuevo"
              className="flex items-center gap-3 rounded-xl border border-line p-3 transition hover:border-brand/40 hover:bg-blue-50/40"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-brand">
                <FilePlus2 className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">Registrar documento</span>
                <span className="block text-[0.7rem] text-muted">Metadatos + archivo</span>
              </span>
              <ArrowRight className="size-4 text-slate-400" />
            </Link>
            <button
              type="button"
              onClick={exportCsv}
              className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:border-brand/40 hover:bg-blue-50/40"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-ok">
                <Download className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">Exportar inventario</span>
                <span className="block text-[0.7rem] text-muted">CSV para Excel</span>
              </span>
              <ArrowRight className="size-4 text-slate-400" />
            </button>
            <Link
              to="/auditoria"
              className="flex items-center gap-3 rounded-xl border border-line p-3 transition hover:border-brand/40 hover:bg-blue-50/40"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-violet-50 text-violet-600">
                <ScrollText className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">Revisar auditoría</span>
                <span className="block text-[0.7rem] text-muted">Trazabilidad completa</span>
              </span>
              <ArrowRight className="size-4 text-slate-400" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
