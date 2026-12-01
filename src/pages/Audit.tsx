import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, ScrollText, Search } from 'lucide-react'
import { db } from '@/lib/db'
import { downloadBlob, formatDateTime, toCSV } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui'
import type { AuditAction } from '@/lib/types'

const actionLabels: Record<AuditAction, string> = {
  create: 'Registro',
  update: 'Actualización',
  soft_delete: 'Borrado lógico',
  restore: 'Restauración',
  purge: 'Borrado definitivo',
  import: 'Importación',
  export: 'Exportación',
  seed: 'Carga inicial',
  reset: 'Reinicio',
  category_create: 'Categoría creada',
  category_update: 'Categoría editada',
  category_delete: 'Categoría eliminada',
}

const toneFor = (action: AuditAction) => {
  if (action === 'soft_delete' || action === 'purge' || action === 'category_delete') return 'danger'
  if (action === 'restore' || action === 'create') return 'ok'
  if (action === 'update' || action === 'category_update') return 'warn'
  return 'brand'
}

export default function Audit() {
  const toast = useToast((state) => state.push)
  const [action, setAction] = useState('')
  const [query, setQuery] = useState('')

  const entries = useLiveQuery(async () => {
    return db.audit.orderBy('at').reverse().toArray()
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (entries ?? []).filter((entry) => {
      if (action && entry.action !== action) return false
      if (!term) return true
      return (
        entry.detail.toLowerCase().includes(term) ||
        entry.actor.toLowerCase().includes(term) ||
        entry.entityId.toLowerCase().includes(term)
      )
    })
  }, [entries, action, query])

  const exportCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Fecha', 'Acción', 'Entidad', 'ID entidad', 'Detalle', 'Actor'],
    ]
    for (const entry of filtered) {
      rows.push([
        formatDateTime(entry.at),
        actionLabels[entry.action] ?? entry.action,
        entry.entity,
        entry.entityId,
        entry.detail,
        entry.actor,
      ])
    }
    downloadBlob(
      new Blob([toCSV(rows)], { type: 'text/csv;charset=utf-8' }),
      'siged-auditoria.csv',
    )
    toast(`Se exportaron ${filtered.length} eventos de auditoría.`)
  }

  return (
    <div className="fade-in">
      <PageHeader
        title="Auditoría"
        subtitle="Registro inmutable de las operaciones realizadas sobre documentos y categorías."
        actions={
          <button type="button" className="btn btn-outline" onClick={exportCsv}>
            <Download className="size-4" />
            Exportar CSV
          </button>
        }
      />

      <Card className="mb-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por detalle, actor o identificador…"
            />
          </div>
          <select
            className="select h-10 w-auto"
            value={action}
            onChange={(event) => setAction(event.target.value)}
            aria-label="Filtrar por acción"
          >
            <option value="">Todas las acciones</option>
            {Object.entries(actionLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted">{filtered.length} eventos</span>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="Sin eventos"
            description="No hay registros que coincidan con los filtros aplicados."
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha y hora</th>
                  <th>Acción</th>
                  <th>Detalle</th>
                  <th>Actor</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap text-[0.78rem] text-muted">
                      {formatDateTime(entry.at)}
                    </td>
                    <td>
                      <Badge tone={toneFor(entry.action) as 'ok' | 'danger' | 'warn' | 'brand'}>
                        {actionLabels[entry.action] ?? entry.action}
                      </Badge>
                    </td>
                    <td className="max-w-[28rem] text-slate-700">{entry.detail}</td>
                    <td className="whitespace-nowrap text-[0.8rem] text-slate-600">
                      {entry.actor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
