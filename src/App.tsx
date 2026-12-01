import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Compass } from 'lucide-react'
import Layout from '@/components/Layout'
import { ToastHost } from '@/components/ui'
import Dashboard from '@/pages/Dashboard'
import Documents from '@/pages/Documents'
import DocumentDetail from '@/pages/DocumentDetail'
import DocumentForm from '@/pages/DocumentForm'
import Categories from '@/pages/Categories'
import Trash from '@/pages/Trash'
import Audit from '@/pages/Audit'
import Settings from '@/pages/Settings'
import Help from '@/pages/Help'

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-brand">
        <Compass className="size-6" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-ink">Página no encontrada</h1>
      <p className="mt-1 max-w-md text-sm text-muted">
        La ruta solicitada no existe dentro de SIGED. Vuelve al panel de control para continuar.
      </p>
      <Link to="/" className="btn btn-primary mt-5">
        Ir al panel de control
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="documentos" element={<Documents />} />
          <Route path="documentos/nuevo" element={<DocumentForm />} />
          <Route path="documentos/:id" element={<DocumentDetail />} />
          <Route path="documentos/:id/editar" element={<DocumentForm />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="papelera" element={<Trash />} />
          <Route path="auditoria" element={<Audit />} />
          <Route path="configuracion" element={<Settings />} />
          <Route path="ayuda" element={<Help />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <ToastHost />
    </HashRouter>
  )
}
