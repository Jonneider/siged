import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { RotateCcw, Trash2 } from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { formatBytes, formatDate } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Card, ConfirmDialog, EmptyState, PageHeader } from '@/components/ui'

export default function Trash() {
  const toast = useToast((state) => state.push)
  const [pendingPurge, setPendingPurge] = useState<string | null>(null)

  const data = useLiveQuery(async () => {
    const [documents, categories, operator] = await Promise.all([
      db.documents.where('status').equals('deleted').toArray(),
      db.categories.toArray(),
      db.settings.get('operator'),
    ])
    return {
      documents: documents.sort((a, b) => (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')),
      categories,
      operator: operator?.value ?? 'Operador',
    }
  }, [])

  const target = data?.documents.find((document) => document.id === pendingPurge)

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

  const purge = async () => {
    if (!pendingPurge || !target) return
    await db.documents.delete(pendingPurge)
    await logAudit({
      actor: data?.operator ?? 'Operador',
      action: 'purge',
      entity: 'document',
      entityId: pendingPurge,
      detail: `Eliminó definitivamente el documento ${target.code}`,
    })
    setPendingPurge(null)
    toast('Documento eliminado definitivamente.', 'info')
  }

  return (
    <div className="fade-in">
      <PageHeader
        title="Papelera"
        subtitle="Los documentos eliminados conservan su integridad y pueden restaurarse."
      />

      <div className="mb-4 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-brand">
          i
        </span>
        <p className="text-sm leading-relaxed text-blue-900">
          SIGED aplica <strong>borrado lógico</strong>: el registro se marca como inactivo en lugar
          de eliminarse. Así se evita la pérdida accidental de información y se mantiene la
          trazabilidad exigida por auditoría.
        </p>
      </div>

      <Card>
        {data && data.documents.length === 0 ? (
          <EmptyState
            icon={Trash2}
            title="La papelera está vacía"
            description="Cuando envíes un documento a la papelera aparecerá aquí y podrás restaurarlo."
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Categoría</th>
                  <th>Eliminado el</th>
                  <th>Archivo</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(data?.documents ?? []).map((document) => {
                  const category = data?.categories.find(
                    (entry) => entry.id === document.categoryId,
                  )
                  return (
                    <tr key={document.id}>
                      <td>
                        <p className="font-semibold text-ink">{document.title}</p>
                        <p className="font-mono text-[0.7rem] text-muted">{document.code}</p>
                      </td>
                      <td className="text-[0.82rem] text-slate-600">{category?.name ?? '—'}</td>
                      <td className="whitespace-nowrap text-[0.82rem] text-slate-600">
                        {formatDate(document.deletedAt)}
                      </td>
                      <td className="whitespace-nowrap text-[0.78rem] text-muted">
                        {formatBytes(document.size)}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => restore(document.id, document.code)}
                          >
                            <RotateCcw className="size-3.5" />
                            Restaurar
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm hover:!text-danger"
                            onClick={() => setPendingPurge(document.id)}
                          >
                            <Trash2 className="size-3.5" />
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingPurge)}
        title="Eliminar definitivamente"
        message={`El documento ${target?.code ?? ''} y su archivo se borrarán de forma permanente. Esta acción no puede deshacerse y quedará registrada en la auditoría.`}
        confirmLabel="Eliminar definitivamente"
        onConfirm={purge}
        onClose={() => setPendingPurge(null)}
      />
    </div>
  )
}
