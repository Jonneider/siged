import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Download,
  Eye,
  FileText,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { documentsToCSV } from '@/lib/backup'
import { createSearchIndex, searchIds } from '@/lib/search'
import { downloadBlob, formatBytes, formatDate } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Badge, Card, ConfirmDialog, EmptyState, PageHeader } from '@/components/ui'

const PAGE_SIZE = 8

type SortKey = 'recent' | 'oldest' | 'title' | 'code'

export default function Documents() {
  const toast = useToast((state) => state.push)
  const [params, setParams] = useSearchParams()
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const data = useLiveQuery(async () => {
    const [documents, categories, operator] = await Promise.all([
      db.documents.toArray(),
      db.categories.toArray(),
      db.settings.get('operator'),
    ])
    return { documents, categories, operator: operator?.value ?? 'Operador' }
  }, [])

  const query = params.get('q') ?? ''
  const categoryId = params.get('categoria') ?? ''
  const status = params.get('estado') ?? 'active'
  const sort = (params.get('orden') as SortKey) ?? 'recent'
  const page = Math.max(1, Number(params.get('pagina') ?? '1') || 1)

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'pagina') next.delete('pagina')
    setParams(next, { replace: true })
  }

  const categoryName = useMemo(
    () => new Map((data?.categories ?? []).map((category) => [category.id, category])),
    [data],
  )

  const index = useMemo(
    () => createSearchIndex(data?.documents ?? []),
    [data?.documents],
  )

  const filtered = useMemo(() => {
    let documents = [...(data?.documents ?? [])]
    if (status !== 'todos') {
      documents = documents.filter((document) => document.status === status)
    }
    if (categoryId) {
      documents = documents.filter((document) => document.categoryId === categoryId)
    }
    const ids = searchIds(index, query)
    if (ids) {
      const allowed = new Set(ids)
      documents = documents.filter((document) => allowed.has(document.id))
    }
    documents.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, 'es')
      if (sort === 'code') return a.code.localeCompare(b.code, 'es')
      if (sort === 'oldest') return a.createdAt.localeCompare(b.createdAt)
      return b.createdAt.localeCompare(a.createdAt)
    })
    return documents
  }, [data?.documents, status, categoryId, query, index, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const documentToDelete = data?.documents.find((document) => document.id === pendingDelete)

  const softDelete = async () => {
    if (!pendingDelete || !data) return
    const now = new Date().toISOString()
    await db.documents.update(pendingDelete, {
      status: 'deleted',
      deletedAt: now,
      updatedAt: now,
    })
    await logAudit({
      actor: data.operator,
      action: 'soft_delete',
      entity: 'document',
      entityId: pendingDelete,
      detail: `Envió a papelera el documento ${documentToDelete?.code ?? ''}`,
    })
    setPendingDelete(null)
    toast('Documento enviado a la papelera. Puedes restaurarlo cuando quieras.', 'info')
  }

  const restore = async (id: string, code: string) => {
    const now = new Date().toISOString()
    await db.documents.update(id, { status: 'active', deletedAt: null, updatedAt: now })
    await logAudit({
      actor: data?.operator ?? 'Operador',
      action: 'restore',
      entity: 'document',
      entityId: id,
      detail: `Restauró el documento ${code}`,
    })
    toast('Documento restaurado correctamente.')
  }

  const exportCsv = () => {
    if (!data) return
    const csv = documentsToCSV(filtered, data.categories)
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'siged-documentos.csv')
    toast(`Se exportaron ${filtered.length} registros en CSV.`)
  }

  const hasFilters = Boolean(query || categoryId || status !== 'active')

  return (
    <div className="fade-in">
      <PageHeader
        title="Documentos"
        subtitle="Inventario digital con metadatos dinámicos, búsqueda indexada y borrado lógico."
        actions={
          <>
            <button type="button" className="btn btn-outline" onClick={exportCsv}>
              <Download className="size-4" />
              Exportar CSV
            </button>
            <Link to="/documentos/nuevo" className="btn btn-primary">
              <Plus className="size-4" />
              Nuevo documento
            </Link>
          </>
        }
      />

      <Card className="mb-4 p-4">
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              className="input pl-9"
              placeholder="Buscar por código, título, remitente, etiqueta o metadato…"
              aria-label="Buscar documentos"
            />
            {query ? (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={categoryId}
                onChange={(event) => updateParam('categoria', event.target.value)}
                className="select h-10 w-auto min-w-[10.5rem] pl-8 text-[0.82rem]"
                aria-label="Filtrar por categoría"
              >
                <option value="">Todas las categorías</option>
                {(data?.categories ?? []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex rounded-lg border border-line bg-white p-0.5">
              {[
                { key: 'active', label: 'Activos' },
                { key: 'deleted', label: 'Papelera' },
                { key: 'todos', label: 'Todos' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => updateParam('estado', option.key === 'active' ? '' : option.key)}
                  className={`rounded-md px-3 py-1.5 text-[0.78rem] font-semibold transition ${
                    status === option.key
                      ? 'bg-ink text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(event) => updateParam('orden', event.target.value)}
              className="select h-10 w-auto text-[0.82rem]"
              aria-label="Ordenar"
            >
              <option value="recent">Más recientes</option>
              <option value="oldest">Más antiguos</option>
              <option value="title">Título (A-Z)</option>
              <option value="code">Código (A-Z)</option>
            </select>
          </div>
        </div>

        {hasFilters ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs text-muted">
            <span>
              {filtered.length} resultado{filtered.length === 1 ? '' : 's'}
              {query ? ` para «${query}»` : ''}
            </span>
            <button
              type="button"
              className="font-semibold text-brand hover:underline"
              onClick={() => setParams(new URLSearchParams(), { replace: true })}
            >
              Limpiar filtros
            </button>
          </div>
        ) : null}
      </Card>

      <Card>
        {visible.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={query ? 'Sin coincidencias' : 'No hay documentos en esta vista'}
            description={
              query
                ? 'Prueba con otro término o limpia los filtros para ver todo el inventario.'
                : 'Registra tu primer documento para comenzar a construir el archivo digital.'
            }
            action={
              query ? (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                >
                  Limpiar filtros
                </button>
              ) : (
                <Link to="/documentos/nuevo" className="btn btn-primary btn-sm">
                  <Plus className="size-4" /> Nuevo documento
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Documento</th>
                    <th>Categoría</th>
                    <th>Fecha</th>
                    <th>Archivo</th>
                    <th>Estado</th>
                    <th className="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((document) => {
                    const category = categoryName.get(document.categoryId)
                    return (
                      <tr key={document.id}>
                        <td className="max-w-[22rem]">
                          <Link
                            to={`/documentos/${document.id}`}
                            className="block truncate font-semibold text-ink hover:text-brand"
                          >
                            {document.title}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="font-mono text-[0.7rem] text-muted">
                              {document.code}
                            </span>
                            {document.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-surface px-1.5 py-0.5 text-[0.62rem] font-medium text-slate-500"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center gap-1.5 text-[0.82rem] text-slate-600">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: category?.color ?? '#94a3b8' }}
                            />
                            {category?.name ?? '—'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-[0.82rem] text-slate-600">
                          {formatDate(document.documentDate)}
                        </td>
                        <td className="whitespace-nowrap text-[0.78rem] text-muted">
                          {formatBytes(document.size)}
                        </td>
                        <td>
                          <Badge tone={document.status === 'active' ? 'ok' : 'danger'}>
                            {document.status === 'active' ? 'Activo' : 'Eliminado'}
                          </Badge>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/documentos/${document.id}`}
                              className="btn btn-ghost btn-icon"
                              aria-label={`Ver ${document.code}`}
                              title="Ver detalle"
                            >
                              <Eye className="size-4" />
                            </Link>
                            <Link
                              to={`/documentos/${document.id}/editar`}
                              className="btn btn-ghost btn-icon"
                              aria-label={`Editar ${document.code}`}
                              title="Editar"
                            >
                              <Pencil className="size-4" />
                            </Link>
                            {document.status === 'active' ? (
                              <button
                                type="button"
                                onClick={() => setPendingDelete(document.id)}
                                className="btn btn-ghost btn-icon hover:!text-danger"
                                aria-label={`Eliminar ${document.code}`}
                                title="Enviar a papelera"
                              >
                                <Trash2 className="size-4" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => restore(document.id, document.code)}
                                className="btn btn-ghost btn-icon hover:!text-ok"
                                aria-label={`Restaurar ${document.code}`}
                                title="Restaurar"
                              >
                                <RotateCcw className="size-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted sm:flex-row">
              <span>
                Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)} de {filtered.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={currentPage <= 1}
                  onClick={() => updateParam('pagina', String(currentPage - 1))}
                >
                  Anterior
                </button>
                <span className="px-2 font-semibold text-slate-600">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => updateParam('pagina', String(currentPage + 1))}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Enviar documento a la papelera"
        message={`El documento ${documentToDelete?.code ?? ''} no se borrará físicamente: se marcará como inactivo y podrá restaurarse desde la papelera. La operación quedará registrada en la auditoría.`}
        confirmLabel="Enviar a papelera"
        onConfirm={softDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
