import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { ensureSeed } from './lib/seed'

async function bootstrap() {
  const container = document.getElementById('root')
  if (!container) throw new Error('No se encontró el contenedor #root')

  const root = ReactDOM.createRoot(container)

  root.render(
    <div className="grid min-h-screen place-items-center bg-ink">
      <div className="flex flex-col items-center gap-3">
        <div className="size-9 animate-spin rounded-full border-2 border-white/20 border-t-cyan" />
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-slate-400">
          Iniciando SIGED
        </p>
      </div>
    </div>,
  )

  try {
    await ensureSeed()
  } catch (error) {
    console.error('No se pudo inicializar la base de datos', error)
  }

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}

void bootstrap()
