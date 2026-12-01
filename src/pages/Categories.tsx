import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  FolderTree,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { slugify } from '@/lib/filename'
import { useToast } from '@/store/toast'
import {
  Badge,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
} from '@/components/ui'
import type { Category, CategoryField, FieldType } from '@/lib/types'

const COLORS = ['#2563eb', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626', '#db2777', '#475569']

interface CategoryDraft {
  name: string
  code: string
  color: string
  description: string
  fields: CategoryField[]
}

const emptyDraft: CategoryDraft = {
  name: '',
  code: '',
  color: COLORS[0],
  description: '',
  fields: [],
}

export default function Categories() {
  const toast = useToast((state) => state.push)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [draft, setDraft] = useState<CategoryDraft>(emptyDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null)

  const data = useLiveQuery(async () => {
    const [categories, documents, operator] = await Promise.all([
      db.categories.toArray(),
      db.documents.toArray(),
      db.settings.get('operator'),
    ])
    return { categories, documents, operator: operator?.value ?? 'Operador' }
  }, [])

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const document of data?.documents ?? []) {
      if (document.status !== 'active') continue
      map.set(document.categoryId, (map.get(document.categoryId) ?? 0) + 1)
    }
    return map
  }, [data?.documents])

  const openNew = () => {
    setEditing(null)
    setDraft({ ...emptyDraft, fields: [] })
    setErrors({})
    setOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setDraft({
      name: category.name,
      code: category.code,
      color: category.color,
      description: category.description,
      fields: category.fields.map((field) => ({ ...field })),
    })
    setErrors({})
    setOpen(true)
  }

  const addField = () => {
    setDraft((previous) => ({
      ...previous,
      fields: [
        ...previous.fields,
        {
          id: crypto.randomUUID(),
          key: '',
          label: '',
          type: 'text',
          required: false,
        },
      ],
    }))
  }

  const updateField = (index: number, patch: Partial<CategoryField>) => {
    setDraft((previous) => ({
      ...previous,
      fields: previous.fields.map((field, position) =>
        position === index ? { ...field, ...patch } : field,
      ),
    }))
  }

  const removeField = (index: number) => {
    setDraft((previous) => ({
      ...previous,
      fields: previous.fields.filter((_, position) => position !== index),
    }))
  }

  const save = async () => {
    const next: Record<string, string> = {}
    if (draft.name.trim().length < 2) next.name = 'Ingresa un nombre.'
    if (!draft.code.trim()) next.code = 'El código es obligatorio.'
    const keys = new Set<string>()
    draft.fields.forEach((field, index) => {
      if (!field.label.trim()) next[`field_label_${index}`] = 'Etiqueta obligatoria.'
      const key = field.key.trim() || slugify(field.label).replace(/-/g, '_')
      if (!key) next[`field_key_${index}`] = 'Clave obligatoria.'
      if (keys.has(key)) next[`field_key_${index}`] = 'Clave duplicada.'
      keys.add(key)
    })
    setErrors(next)
    if (Object.keys(next).length > 0) {
      toast('Revisa los campos del esquema antes de guardar.', 'error')
      return
    }

    const now = new Date().toISOString()
    const category: Category = {
      id: editing?.id ?? crypto.randomUUID(),
      name: draft.name.trim(),
      code: draft.code.trim().toUpperCase(),
      color: draft.color,
      description: draft.description.trim(),
      fields: draft.fields.map((field) => ({
        ...field,
        key: (field.key.trim() || slugify(field.label).replace(/-/g, '_')).toLowerCase(),
        label: field.label.trim(),
        options:
          field.type === 'select'
            ? (field.options ?? []).map((option) => option.trim()).filter(Boolean)
            : undefined,
      })),
      createdAt: editing?.createdAt ?? now,
    }

    await db.categories.put(category)
    await logAudit({
      actor: data?.operator ?? 'Operador',
      action: editing ? 'category_update' : 'category_create',
      entity: 'category',
      entityId: category.id,
      detail: `${editing ? 'Actualizó' : 'Creó'} la categoría ${category.name} (${category.fields.length} campos)`,
    })
    toast(editing ? 'Categoría actualizada.' : 'Categoría creada.')
    setOpen(false)
  }

  const remove = async () => {
    if (!pendingDelete) return
    const linked = (data?.documents ?? []).filter(
      (document) => document.categoryId === pendingDelete.id,
    ).length
    if (linked > 0) {
      toast(
        `No se puede eliminar: hay ${linked} documento(s) asociados a esta categoría.`,
        'error',
      )
      setPendingDelete(null)
      return
    }
    await db.categories.delete(pendingDelete.id)
    await logAudit({
      actor: data?.operator ?? 'Operador',
      action: 'category_delete',
      entity: 'category',
      entityId: pendingDelete.id,
      detail: `Eliminó la categoría ${pendingDelete.name}`,
    })
    toast('Categoría eliminada.')
    setPendingDelete(null)
  }

  return (
    <div className="fade-in">
      <PageHeader
        title="Categorías"
        subtitle="Cada categoría define su propio esquema de metadatos dinámicos."
        actions={
          <button type="button" className="btn btn-primary" onClick={openNew}>
            <Plus className="size-4" />
            Nueva categoría
          </button>
        }
      />

      {data && data.categories.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderTree}
            title="Sin categorías"
            description="Crea la primera categoría para definir los campos de tus documentos."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
                <Plus className="size-4" /> Nueva categoría
              </button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(data?.categories ?? []).map((category) => (
            <Card key={category.id} className="flex flex-col overflow-hidden">
              <div className="h-1.5 w-full" style={{ backgroundColor: category.color }} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-ink">{category.name}</h2>
                    <span className="font-mono text-[0.7rem] font-semibold text-muted">
                      {category.code}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => openEdit(category)}
                      aria-label={`Editar ${category.name}`}
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon hover:!text-danger"
                      onClick={() => setPendingDelete(category)}
                      aria-label={`Eliminar ${category.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                  {category.description || 'Sin descripción.'}
                </p>
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                  <Badge tone="brand">{category.fields.length} campos</Badge>
                  <Badge>{counts.get(category.id) ?? 0} documentos</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        description="Define el nombre, el color y los campos que se solicitarán al registrar documentos."
        size="xl"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={save}>
              {editing ? 'Guardar cambios' : 'Crear categoría'}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <Field label="Nombre" required error={errors.name}>
              <input
                className="input"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Ej. Oficios"
              />
            </Field>
            <Field label="Código" required error={errors.code} hint="Prefijo de numeración">
              <input
                className="input font-mono uppercase"
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value })}
                placeholder="OFI"
              />
            </Field>
          </div>

          <Field label="Descripción">
            <textarea
              className="textarea min-h-[4.5rem]"
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              placeholder="¿Qué tipo de documentos agrupa esta categoría?"
            />
          </Field>

          <div>
            <p className="label">Color identificador</p>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setDraft({ ...draft, color })}
                  className={`size-7 rounded-full border-2 transition ${
                    draft.color === color ? 'border-ink scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Color ${color}`}
                />
              ))}
              <input
                type="color"
                value={draft.color}
                onChange={(event) => setDraft({ ...draft, color: event.target.value })}
                className="h-7 w-9 cursor-pointer rounded border border-line bg-white p-0.5"
                aria-label="Color personalizado"
              />
            </div>
          </div>

          <div className="rounded-xl border border-line">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">Campos del esquema</p>
                <p className="text-xs text-muted">
                  Metadatos que se solicitarán al registrar un documento.
                </p>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addField}>
                <Plus className="size-3.5" />
                Añadir campo
              </button>
            </div>

            <div className="space-y-3 p-4">
              {draft.fields.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted">
                  Aún no hay campos. Añade al menos uno para capturar metadatos.
                </p>
              ) : null}

              {draft.fields.map((field, index) => (
                <div key={field.id} className="rounded-lg border border-line bg-surface/40 p-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="size-4 shrink-0 text-slate-300" />
                    <div className="grid flex-1 gap-2 sm:grid-cols-2">
                      <input
                        className="input h-9"
                        value={field.label}
                        onChange={(event) => {
                          const label = event.target.value
                          updateField(index, {
                            label,
                            key: field.key || slugify(label).replace(/-/g, '_'),
                          })
                        }}
                        placeholder="Etiqueta visible (Ej. N° de oficio)"
                      />
                      <input
                        className="input h-9 font-mono text-xs"
                        value={field.key}
                        onChange={(event) =>
                          updateField(index, {
                            key: slugify(event.target.value).replace(/-/g, '_'),
                          })
                        }
                        placeholder="clave_interna"
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon shrink-0 hover:!text-danger"
                      onClick={() => removeField(index)}
                      aria-label="Quitar campo"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 pl-6">
                    <select
                      className="select h-9 w-auto text-xs"
                      value={field.type}
                      onChange={(event) =>
                        updateField(index, { type: event.target.value as FieldType })
                      }
                    >
                      <option value="text">Texto</option>
                      <option value="textarea">Texto largo</option>
                      <option value="date">Fecha</option>
                      <option value="number">Número</option>
                      <option value="select">Lista de opciones</option>
                    </select>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(event) =>
                          updateField(index, { required: event.target.checked })
                        }
                        className="size-3.5 accent-blue-600"
                      />
                      Obligatorio
                    </label>
                  </div>

                  {field.type === 'select' ? (
                    <div className="mt-2 pl-6">
                      <input
                        className="input h-9 text-xs"
                        value={(field.options ?? []).join(', ')}
                        onChange={(event) =>
                          updateField(index, {
                            options: event.target.value.split(',').map((option) => option.trim()),
                          })
                        }
                        placeholder="Opciones separadas por comas: Hurto, Robo, Otro"
                      />
                    </div>
                  ) : null}

                  {errors[`field_label_${index}`] || errors[`field_key_${index}`] ? (
                    <p className="mt-1 pl-6 text-xs font-medium text-danger">
                      {errors[`field_label_${index}`] ?? errors[`field_key_${index}`]}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Eliminar categoría"
        message={`¿Eliminar la categoría ${pendingDelete?.name ?? ''}? Solo es posible si no tiene documentos asociados.`}
        confirmLabel="Eliminar"
        onConfirm={remove}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
