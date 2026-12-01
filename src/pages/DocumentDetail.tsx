import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  RotateCcw,
  Trash2,
  User,
} from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { downloadBlob, formatBytes, formatDate, formatDateTime } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Badge, Card, ConfirmDialog, EmptyState } from '@/components/ui'
import PdfPreview from '@/components/PdfPreview'

const actionLabels: Record<string, string> = {
  create: 'Documento registrado',
  update: 'Metadatos actualizados',
  soft_delete: 'Enviado a papelera',
  restore: 'Documento restaurado',
  purge: 'Eliminado definitivamente',
}

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast((state) => state.push)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const data = useLiveQuery(async () => {
    if (!id) return null
    const [document, categories, audit, operator] = await Promise.all([
      db.documents.get(id),
      db.categories.toArray(),
      db.audit.where('entityId').equals(id).toArray(),
      db.settings.get('operator'),
    ])
    return {
      document,
      category: categories.find((entry) => entry.id === document?.categoryId),
      audit: audit.sort((a, b) => b.at.localeCompare(a.at)),
      operator: operator?.value ?? 'Operador',
    }
  }, [id])

  useEffect(() => {
    if (!data?.document?.blob) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(data.document.blob)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [data?.document?.blob])

  if (data === undefined) {
    return <div className="card h-72 animate-pulse" />
  }

  if (!data?.document) {
    return (
      <Card>
        <EmptyState
          icon={FileText}
          title="Documento no encontrado"
          description="El registro solicitado no existe o fue eliminado definitivamente."
          action={
            <Link to="/documentos" className="btn btn-primary btn-sm">
              Volver al inventario
            </Link>
          }
        />
      </Card>
    )
  }

  const { document, category, audit, operator } = data
  const isDeleted = document.status === 'deleted'
  const isPdf = document.mimeType.includes('pdf')
  const isImage = document.mimeType.startsWith('image/')

  const softDelete = async () => {
    const now = new Date().toISOString()
    await db.documents.update(document.id, {
      status: 'deleted',
      deletedAt: now,
      updatedAt: now,
    })
    await logAudit({
      actor: operator,
      action: 'soft_delete',
      entity: 'document',
      entityId: document.id,
      detail: `Envió a papelera el documento ${document.code}`,
    })
    setConfirmDelete(false)
    toast('Documento enviado a la papelera.', 'info')
  }

  const restore = async () => {
    const now = new Date().toISOString()
    await db.documents.update(document.id, {
      status: 'active',
      deletedAt: null,
      updatedAt: now,
    })
    await logAudit({
      actor: operator,
      action: 'restore',
      entity: 'document',
      entityId: document.id,
      detail: `Restauró el documento ${document.code}`,
    })
    toast('Documento restaurado correctamente.')
  }

  const download = () => {
    if (!document.blob) {
      toast('Este registro no tiene un archivo asociado.', 'error')
      return
    }
    downloadBlob(document.blob, document.fileName)
    toast('Descarga iniciada.')
  }

  return (
    <div className="fade-in">
      <Link
        to="/documentos"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        Volver al inventario
      </Link>

      {isDeleted ? (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-800">
            Este documento está en la papelera. Conserva su integridad y puede restaurarse.
          </p>
          <button type="button" className="btn btn-outline btn-sm shrink-0" onClick={restore}>
            <RotateCcw className="size-4" />
            Restaurar
          </button>
        </div>
      ) : null}

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold"
              style={{
                backgroundColor: `${category?.color ?? '#64748b'}14`,
                color: category?.color ?? '#64748b',
              }}
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: category?.color ?? '#64748b' }}
              />
              {category?.name ?? 'Sin categoría'}
            </span>
            <span className="font-mono text-xs font-semibold text-muted">{document.code}</span>
            <Badge tone={isDeleted ? 'danger' : 'ok'}>
              {isDeleted ? 'Eliminado' : 'Activo'}
            </Badge>
          </div>
          <h1 className="max-w-3xl text-2xl font-bold leading-tight tracking-tight text-ink">
            {document.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Registrado el {formatDateTime(document.createdAt)} por {document.createdBy}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-outline" onClick={download}>
            <Download className="size-4" />
            Descargar
          </button>
          <Link to={`/documentos/${document.id}/editar`} className="btn btn-outline">
            <Pencil className="size-4" />
            Editar
          </Link>
          {isDeleted ? (
            <button type="button" className="btn btn-primary" onClick={restore}>
              <RotateCcw className="size-4" />
              Restaurar
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-4" />
              Eliminar
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-ink">Información del documento</h2>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">
                  Código
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {document.code}
                </dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">
                  Fecha del documento
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-sm text-ink">
                  <Calendar className="size-3.5 text-slate-400" />
                  {formatDate(document.documentDate)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">
                  Remitente / responsable
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-sm text-ink">
                  <User className="size-3.5 text-slate-400" />
                  {document.sender}
                </dd>
              </div>
            </dl>

            {document.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {document.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-surface px-2 py-1 text-[0.7rem] font-medium text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-ink">Metadatos del esquema</h2>
              <span className="text-xs text-muted">{category?.fields.length ?? 0} campos</span>
            </div>
            {category && category.fields.length > 0 ? (
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {category.fields.map((field) => (
                  <div
                    key={field.id}
                    className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
                  >
                    <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">
                      {field.label}
                    </dt>
                    <dd className="mt-0.5 whitespace-pre-line text-sm text-ink">
                      {field.type === 'date'
                        ? formatDate(document.metadata[field.key])
                        : document.metadata[field.key] || '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted">Sin metadatos adicionales.</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-semibold text-ink">Archivo digital</h2>
              <p className="truncate font-mono text-[0.68rem] text-muted" title={document.fileName}>
                {document.fileName}
              </p>
            </div>

            <div className="bg-slate-100">
              {isPdf && document.blob ? (
                <PdfPreview blob={document.blob} />
              ) : previewUrl && isImage ? (
                <img
                  src={previewUrl}
                  alt={`Vista previa de ${document.code}`}
                  className="h-64 w-full object-contain"
                />
              ) : (
                <div className="flex h-64 flex-col items-center justify-center gap-2 text-muted">
                  <FileText className="size-10 text-slate-300" />
                  <p className="text-xs">Vista previa no disponible</p>
                </div>
              )}
            </div>

            <div className="space-y-3 p-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Tamaño</span>
                <span className="font-medium text-ink">{formatBytes(document.size)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Tipo</span>
                <span className="font-medium text-ink">
                  {document.mimeType.split('/')[1]?.toUpperCase() ?? 'ARCHIVO'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Actualizado</span>
                <span className="font-medium text-ink">{formatDate(document.updatedAt)}</span>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" className="btn btn-outline btn-sm flex-1" onClick={download}>
                  <Download className="size-3.5" />
                  Descargar
                </button>
                {previewUrl ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm flex-1"
                    onClick={() => window.open(previewUrl, '_blank', 'noopener')}
                  >
                    <ExternalLink className="size-3.5" />
                    Abrir
                  </button>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-ink">Trazabilidad</h2>
            <ol className="space-y-3">
              {audit.map((entry) => (
                <li key={entry.id} className="flex gap-2.5">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {actionLabels[entry.action] ?? entry.action}
                    </p>
                    <p className="text-[0.7rem] text-muted">
                      {formatDateTime(entry.at)} · {entry.actor}
                    </p>
                  </div>
                </li>
              ))}
              {audit.length === 0 ? (
                <p className="text-sm text-muted">Sin eventos registrados.</p>
              ) : null}
            </ol>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Enviar documento a la papelera"
        message={`El documento ${document.code} se marcará como inactivo. No se eliminará físicamente y podrá restaurarse; la operación quedará en la auditoría.`}
        confirmLabel="Enviar a papelera"
        onConfirm={softDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  )
}
