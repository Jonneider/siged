import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, FileCheck2, Save, Sparkles, Wand2 } from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { buildFileName, suggestCode } from '@/lib/filename'
import { todayISO } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Card, Field, PageHeader } from '@/components/ui'
import FileDrop from '@/components/FileDrop'
import type { Category, DocRecord } from '@/lib/types'

interface FormState {
  title: string
  categoryId: string
  code: string
  documentDate: string
  sender: string
  tags: string
  metadata: Record<string, string>
  file: File | null
}

function blankForm(category?: Category, sequence = 1): FormState {
  return {
    title: '',
    categoryId: category?.id ?? '',
    code: category ? suggestCode(category.code, sequence) : '',
    documentDate: todayISO(),
    sender: '',
    tags: '',
    metadata: {},
    file: null,
  }
}

function toForm(document: DocRecord): FormState {
  return {
    title: document.title,
    categoryId: document.categoryId,
    code: document.code,
    documentDate: document.documentDate,
    sender: document.sender,
    tags: document.tags.join(', '),
    metadata: { ...document.metadata },
    file: null,
  }
}

export default function DocumentForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast((state) => state.push)

  const data = useLiveQuery(async () => {
    const [categories, document, documents, operator] = await Promise.all([
      db.categories.toArray(),
      id ? db.documents.get(id) : Promise.resolve(null),
      db.documents.toArray(),
      db.settings.get('operator'),
    ])
    return { categories, document, documents, operator: operator?.value ?? 'Operador' }
  }, [id])

  const [form, setForm] = useState<FormState | null>(null)
  const [initialized, setInitialized] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!data) return
    const key = id ?? 'new'
    if (initialized === key) return
    setForm(
      data.document
        ? toForm(data.document)
        : blankForm(data.categories[0], (data.documents?.length ?? 0) + 1),
    )
    setInitialized(key)
  }, [data, id, initialized])

  if (!data || !form) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200/70" />
        <div className="card h-72 animate-pulse" />
      </div>
    )
  }

  if (isEdit && !data.document) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <p className="text-lg font-semibold text-ink">Documento no encontrado</p>
        <p className="mt-1 text-sm text-muted">
          El registro que intentas editar no existe o fue eliminado.
        </p>
        <Link to="/documentos" className="btn btn-primary mt-4">
          Volver al inventario
        </Link>
      </div>
    )
  }

  const category = data.categories.find((entry) => entry.id === form.categoryId)
  const existing = data.document
  const originalName = form.file?.name ?? existing?.originalName ?? `${form.code}.pdf`
  const previewName = buildFileName({
    code: form.code,
    title: form.title,
    sender: form.sender,
    documentDate: form.documentDate,
    originalName,
  })

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => (previous ? { ...previous, [key]: value } : previous))
    setErrors((previous) => {
      if (!previous[key as string]) return previous
      const next = { ...previous }
      delete next[key as string]
      return next
    })
  }

  const changeCategory = (categoryId: string) => {
    const nextCategory = data.categories.find((entry) => entry.id === categoryId)
    const sequence =
      (data.documents ?? []).filter((document) => document.categoryId === categoryId).length + 1
    setForm((previous) =>
      previous
        ? {
            ...previous,
            categoryId,
            code: nextCategory ? suggestCode(nextCategory.code, sequence) : previous.code,
            metadata: {},
          }
        : previous,
    )
  }

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (form.title.trim().length < 3) next.title = 'Ingresa un título de al menos 3 caracteres.'
    if (!form.categoryId) next.categoryId = 'Selecciona una categoría.'
    if (!form.code.trim()) next.code = 'El código es obligatorio.'
    if (!form.documentDate) next.documentDate = 'Indica la fecha del documento.'
    if (!form.sender.trim()) next.sender = 'Indica el remitente o responsable.'
    if (!isEdit && !form.file) next.file = 'Selecciona el archivo del documento.'
    for (const field of category?.fields ?? []) {
      if (field.required && !form.metadata[field.key]?.trim()) {
        next[`meta_${field.key}`] = 'Campo obligatorio.'
      }
    }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Revisa los campos marcados en rojo antes de guardar.', 'error')
      return false
    }
    return true
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate() || !category) return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const tags = form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 8)

      const record: DocRecord = {
        id: existing?.id ?? crypto.randomUUID(),
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        categoryId: form.categoryId,
        documentDate: form.documentDate,
        sender: form.sender.trim(),
        tags,
        metadata: form.metadata,
        fileName: previewName,
        originalName,
        mimeType: form.file?.type || existing?.mimeType || 'application/pdf',
        size: form.file?.size ?? existing?.size ?? 0,
        blob: form.file ?? existing?.blob,
        status: existing?.status ?? 'active',
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        deletedAt: existing?.deletedAt ?? null,
        createdBy: existing?.createdBy ?? data.operator,
      }

      await db.documents.put(record)
      await logAudit({
        actor: data.operator,
        action: existing ? 'update' : 'create',
        entity: 'document',
        entityId: record.id,
        detail: existing
          ? `Actualizó el documento ${record.code}`
          : `Registró el documento ${record.code}`,
      })

      toast(existing ? 'Documento actualizado correctamente.' : 'Documento registrado correctamente.')
      navigate(`/documentos/${record.id}`)
    } catch (error) {
      console.error(error)
      toast('Ocurrió un error al guardar el documento.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-in">
      <PageHeader
        title={isEdit ? 'Editar documento' : 'Nuevo documento'}
        subtitle={
          isEdit
            ? `Actualiza los metadatos y el archivo de ${existing?.code}.`
            : 'Completa los metadatos del esquema y adjunta el archivo digital.'
        }
        actions={
          <>
            <Link to={isEdit && existing ? `/documentos/${existing.id}` : '/documentos'} className="btn btn-outline">
              <ArrowLeft className="size-4" />
              Cancelar
            </Link>
            <button type="submit" form="document-form" className="btn btn-primary" disabled={saving}>
              <Save className="size-4" />
              {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar documento'}
            </button>
          </>
        }
      />

      <form id="document-form" onSubmit={submit} className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-ink">Información general</h2>
            <div className="space-y-4">
              <Field
                label="Título del documento"
                required
                error={errors.title}
                htmlFor="field-title"
              >
                <input
                  id="field-title"
                  className="input"
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="Ej. Solicitud de actualización del inventario archivístico"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Categoría"
                  required
                  error={errors.categoryId}
                  htmlFor="field-category"
                >
                  <select
                    id="field-category"
                    className="select"
                    value={form.categoryId}
                    onChange={(event) => changeCategory(event.target.value)}
                  >
                    <option value="">Selecciona una categoría</option>
                    {data.categories.map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  label="Código del documento"
                  required
                  error={errors.code}
                  hint="Se normaliza automáticamente (mayúsculas y guiones)."
                  htmlFor="field-code"
                >
                  <div className="flex gap-2">
                    <input
                      id="field-code"
                      className="input font-mono"
                      value={form.code}
                      onChange={(event) => update('code', event.target.value)}
                      placeholder="OFI-2026-0001"
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-icon shrink-0"
                      title="Sugerir código"
                      onClick={() => {
                        if (!category) return
                        const sequence =
                          (data.documents ?? []).filter(
                            (document) => document.categoryId === category.id,
                          ).length + 1
                        update('code', suggestCode(category.code, sequence))
                      }}
                    >
                      <Wand2 className="size-4" />
                    </button>
                  </div>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Fecha del documento"
                  required
                  error={errors.documentDate}
                  htmlFor="field-date"
                >
                  <input
                    id="field-date"
                    type="date"
                    className="input"
                    value={form.documentDate}
                    onChange={(event) => update('documentDate', event.target.value)}
                  />
                </Field>
                <Field
                  label="Remitente / responsable"
                  required
                  error={errors.sender}
                  htmlFor="field-sender"
                >
                  <input
                    id="field-sender"
                    className="input"
                    value={form.sender}
                    onChange={(event) => update('sender', event.target.value)}
                    placeholder="Unidad, empresa o persona"
                  />
                </Field>
              </div>

              <Field
                label="Etiquetas"
                hint="Sepáralas con comas. Se usan para búsqueda y filtros (máx. 8)."
                htmlFor="field-tags"
              >
                <input
                  id="field-tags"
                  className="input"
                  value={form.tags}
                  onChange={(event) => update('tags', event.target.value)}
                  placeholder="digitalización, prioridad-alta, inventario"
                />
              </Field>
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-ink">
                  Metadatos de {category?.name ?? 'la categoría'}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Campos definidos dinámicamente por el esquema de la categoría.
                </p>
              </div>
              <span className="badge badge-brand">{category?.fields.length ?? 0} campos</span>
            </div>

            {category && category.fields.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {category.fields.map((field) => (
                  <div
                    key={field.id}
                    className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
                  >
                    <Field
                      label={field.label}
                      required={field.required}
                      error={errors[`meta_${field.key}`]}
                      htmlFor={`meta-${field.key}`}
                    >
                      {field.type === 'textarea' ? (
                        <textarea
                          id={`meta-${field.key}`}
                          className="textarea"
                          value={form.metadata[field.key] ?? ''}
                          onChange={(event) =>
                            update('metadata', {
                              ...form.metadata,
                              [field.key]: event.target.value,
                            })
                          }
                          placeholder={field.placeholder}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          id={`meta-${field.key}`}
                          className="select"
                          value={form.metadata[field.key] ?? ''}
                          onChange={(event) =>
                            update('metadata', {
                              ...form.metadata,
                              [field.key]: event.target.value,
                            })
                          }
                        >
                          <option value="">Selecciona una opción</option>
                          {(field.options ?? []).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`meta-${field.key}`}
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          className="input"
                          value={form.metadata[field.key] ?? ''}
                          onChange={(event) =>
                            update('metadata', {
                              ...form.metadata,
                              [field.key]: event.target.value,
                            })
                          }
                          placeholder={field.placeholder}
                        />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-surface px-4 py-3 text-sm text-muted">
                Esta categoría no tiene campos adicionales definidos.
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="mb-1 font-semibold text-ink">Archivo digital</h2>
            <p className="mb-3 text-xs text-muted">
              Se almacena en este dispositivo junto con los metadatos.
            </p>
            <FileDrop
              file={form.file}
              existing={
                existing
                  ? { name: existing.originalName, size: existing.size }
                  : null
              }
              onChange={(file) => update('file', file)}
            />
            {errors.file ? (
              <p className="mt-2 text-xs font-medium text-danger">{errors.file}</p>
            ) : null}
          </Card>

          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="size-4 text-brand" />
              <h2 className="font-semibold text-ink">Nomenclatura automática</h2>
            </div>
            <p className="mb-3 text-xs text-muted">
              Regla RN-03: código + remitente + fecha, sin acentos ni espacios.
            </p>
            <div className="rounded-lg border border-line bg-surface/70 px-3 py-2.5 font-mono text-[0.72rem] leading-relaxed break-all text-slate-700">
              {previewName}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-ink">Resumen</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Categoría</dt>
                <dd className="text-right font-medium text-ink">{category?.name ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Código</dt>
                <dd className="font-mono text-[0.78rem] font-medium text-ink">
                  {form.code || '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Campos del esquema</dt>
                <dd className="font-medium text-ink">{category?.fields.length ?? 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Etiquetas</dt>
                <dd className="font-medium text-ink">
                  {form.tags.split(',').filter((tag) => tag.trim()).length}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[0.7rem] leading-snug text-emerald-800">
              <FileCheck2 className="mt-0.5 size-3.5 shrink-0" />
              El documento quedará disponible sin conexión y con trazabilidad de auditoría.
            </div>
          </Card>
        </div>

        <div className="flex justify-end gap-2 xl:col-span-3">
          <Link
            to={isEdit && existing ? `/documentos/${existing.id}` : '/documentos'}
            className="btn btn-outline"
          >
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save className="size-4" />
            {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar documento'}
          </button>
        </div>
      </form>
    </div>
  )
}
