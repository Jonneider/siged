import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Database,
  FilePlus2,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Card, PageHeader } from '@/components/ui'

const steps = [
  {
    icon: FilePlus2,
    title: 'Registra el documento',
    text: 'Completa el título, la categoría y los metadatos del esquema. Adjunta el PDF o la imagen; el nombre se normaliza automáticamente.',
    to: '/documentos/nuevo',
    cta: 'Nuevo documento',
  },
  {
    icon: Search,
    title: 'Encuéntralo en segundos',
    text: 'La búsqueda indexada cubre código, título, remitente, etiquetas y todos los metadatos. Combínala con filtros por categoría y estado.',
    to: '/documentos',
    cta: 'Ir al inventario',
  },
  {
    icon: ShieldCheck,
    title: 'Elimina sin perder información',
    text: 'El borrado lógico marca el registro como inactivo. Puedes restaurarlo desde la papelera y toda la operación queda auditada.',
    to: '/papelera',
    cta: 'Ver papelera',
  },
  {
    icon: Database,
    title: 'Respalda y restaura',
    text: 'Exporta un JSON con documentos, archivos y auditoría. Restáuralo en otro equipo para continuar donde lo dejaste.',
    to: '/configuracion',
    cta: 'Configuración',
  },
  {
    icon: RotateCcw,
    title: 'Adapta los esquemas',
    text: 'Crea categorías y define sus campos sin tocar el código. Los formularios se generan dinámicamente a partir del esquema.',
    to: '/categorias',
    cta: 'Gestionar categorías',
  },
]

export default function Help() {
  return (
    <div className="fade-in">
      <PageHeader
        title="Guía rápida"
        subtitle="Todo lo necesario para operar SIGED en cinco pasos."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {steps.map((step, index) => {
          const Icon = step.icon
          return (
            <Card key={step.title} className="flex gap-4 p-5">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-brand">
                <Icon className="size-5" />
              </div>
              <div className="flex-1">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Paso {index + 1}
                </p>
                <h2 className="mt-0.5 font-semibold text-ink">{step.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
                <Link
                  to={step.to}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  {step.cta} <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-4 p-5">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="size-4 text-brand" />
          <h2 className="font-semibold text-ink">Conceptos clave</h2>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-ink">Metadatos dinámicos</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-muted">
              Campos definidos por categoría y almacenados como JSON, sin modificar el esquema de la
              base de datos.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Borrado lógico</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-muted">
              El registro no se elimina: se marca como inactivo para permitir su recuperación y
              conservar la trazabilidad.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Persistencia offline</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-muted">
              Los archivos y metadatos se guardan en IndexedDB, en el propio dispositivo, sin
              depender de internet.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">Auditoría</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-muted">
              Cada alta, edición, borrado o restauración registra actor, fecha y detalle.
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="mt-4 p-5">
        <h2 className="mb-2 font-semibold text-ink">Buenas prácticas</h2>
        <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-muted">
          <li>Descarga un respaldo antes de limpiar los datos del navegador.</li>
          <li>Usa códigos únicos y consistentes: facilitan la búsqueda y el ordenamiento.</li>
          <li>Digitaliza en PDF y verifica que el texto sea legible antes de registrar.</li>
          <li>No elimines categorías con documentos asociados: el sistema lo bloquea.</li>
          <li>Revisa la auditoría periódicamente para detectar operaciones inusuales.</li>
        </ul>
      </Card>
    </div>
  )
}
