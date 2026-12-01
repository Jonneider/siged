import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  AlertTriangle,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { db, logAudit } from '@/lib/db'
import { downloadBackup, importBackup } from '@/lib/backup'
import { resetDemoData } from '@/lib/seed'
import { formatBytes, formatDateTime } from '@/lib/utils'
import { useToast } from '@/store/toast'
import { Card, ConfirmDialog, Field, PageHeader } from '@/components/ui'

export default function Settings() {
  const toast = useToast((state) => state.push)
  const fileInput = useRef<HTMLInputElement>(null)
  const [institution, setInstitution] = useState('')
  const [operator, setOperator] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null)

  const settings = useLiveQuery(async () => {
    const rows = await db.settings.toArray()
    return Object.fromEntries(rows.map((row) => [row.key, row.value]))
  }, [])

  useEffect(() => {
    if (!settings || loaded) return
    setInstitution(settings.institution ?? '')
    setOperator(settings.operator ?? '')
    setLoaded(true)
  }, [settings, loaded])

  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then((estimate) => {
        setStorage({ usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 })
      })
    }
  }, [settings])

  const saveIdentity = async () => {
    if (!institution.trim() || !operator.trim()) {
      toast('Completa el nombre de la institución y del operador.', 'error')
      return
    }
    await db.settings.bulkPut([
      { key: 'institution', value: institution.trim() },
      { key: 'operator', value: operator.trim() },
    ])
    await logAudit({
      actor: operator.trim(),
      action: 'update',
      entity: 'system',
      entityId: 'settings',
      detail: 'Actualizó la identidad del sistema',
    })
    toast('Configuración guardada.')
  }

  const backup = async () => {
    try {
      const fileName = await downloadBackup()
      toast(`Respaldo generado: ${fileName}`)
    } catch {
      toast('No se pudo generar el respaldo.', 'error')
    }
  }

  const restore = async (file: File | undefined) => {
    if (!file) return
    try {
      const result = await importBackup(file)
      toast(`Respaldo restaurado: ${result.documents} documentos y ${result.categories} categorías.`)
      setLoaded(false)
    } catch (error) {
      toast(error instanceof Error ? error.message : 'No se pudo importar el respaldo.', 'error')
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const reset = async () => {
    await resetDemoData()
    setConfirmReset(false)
    setLoaded(false)
    toast('Datos de demostración restablecidos.')
  }

  const usagePercent =
    storage && storage.quota > 0 ? Math.min(100, (storage.usage / storage.quota) * 100) : 0

  return (
    <div className="fade-in">
      <PageHeader
        title="Configuración"
        subtitle="Identidad del sistema, respaldos y administración del almacenamiento local."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            <h2 className="font-semibold text-ink">Identidad del sistema</h2>
          </div>
          <div className="space-y-4">
            <Field label="Institución / organización" required>
              <input
                className="input"
                value={institution}
                onChange={(event) => setInstitution(event.target.value)}
                placeholder="Nombre de la institución"
              />
            </Field>
            <Field
              label="Operador actual"
              required
              hint="Se registra en la auditoría de cada operación."
            >
              <input
                className="input"
                value={operator}
                onChange={(event) => setOperator(event.target.value)}
                placeholder="Nombre y apellido"
              />
            </Field>
            <button type="button" className="btn btn-primary" onClick={saveIdentity}>
              <Save className="size-4" />
              Guardar configuración
            </button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Database className="size-4 text-brand" />
            <h2 className="font-semibold text-ink">Respaldos</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Exporta un archivo JSON con categorías, documentos, archivos y auditoría. Guárdalo en un
            dispositivo externo para proteger la información ante fallas del equipo.
          </p>
          <div className="mt-3 rounded-lg bg-surface px-3 py-2 text-xs text-slate-600">
            Último respaldo:{' '}
            <strong>
              {settings?.lastBackupAt ? formatDateTime(settings.lastBackupAt) : 'sin registrar'}
            </strong>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={backup}>
              <Download className="size-4" />
              Descargar respaldo
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => fileInput.current?.click()}
            >
              <Upload className="size-4" />
              Restaurar respaldo
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => restore(event.target.files?.[0])}
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <HardDrive className="size-4 text-brand" />
            <h2 className="font-semibold text-ink">Almacenamiento local</h2>
          </div>
          {storage ? (
            <>
              <div className="flex items-end justify-between">
                <p className="text-2xl font-bold text-ink">{formatBytes(storage.usage)}</p>
                <p className="text-xs text-muted">de {formatBytes(storage.quota)} disponibles</p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.max(1, usagePercent)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                {usagePercent.toFixed(1)} % del espacio asignado al navegador.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              El navegador no expone métricas de almacenamiento en este contexto.
            </p>
          )}
          <p className="mt-4 rounded-lg bg-surface px-3 py-2 text-xs leading-relaxed text-slate-600">
            Los datos viven en IndexedDB dentro de este navegador. Si borras los datos de navegación,
            se perderán: descarga un respaldo antes.
          </p>
        </Card>

        <Card className="border-red-200 p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="size-4 text-danger" />
            <h2 className="font-semibold text-ink">Zona de riesgo</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Restablece la base local a los datos de demostración. Se eliminarán los documentos y
            categorías actuales.
          </p>
          <button
            type="button"
            className="btn btn-danger mt-4"
            onClick={() => setConfirmReset(true)}
          >
            <RefreshCw className="size-4" />
            Restablecer demostración
          </button>
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <h2 className="font-semibold text-ink">Acerca de SIGED</h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
          Sistema Integral de Gestión Documental: caso de estudio de análisis, diseño e
          implementación de un protocolo de persistencia offline con metadatos dinámicos, borrado
          lógico, búsqueda indexada y auditoría.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-[0.7rem]">
          {['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Dexie / IndexedDB', 'PWA', 'MiniSearch', 'Vitest', 'Playwright'].map(
            (tech) => (
              <span key={tech} className="rounded-md bg-surface px-2 py-1 font-medium text-slate-600">
                {tech}
              </span>
            ),
          )}
        </div>
        <p className="mt-3 text-xs text-muted">
          v1.0 · Proyecto de portafolio de Jonneider Almeida · Licencia MIT
        </p>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Restablecer datos de demostración"
        message="Se eliminarán todos los documentos, categorías y registros de auditoría actuales, y se volverá a cargar el conjunto de datos de ejemplo. Esta acción no se puede deshacer."
        confirmLabel="Sí, restablecer"
        onConfirm={reset}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}
