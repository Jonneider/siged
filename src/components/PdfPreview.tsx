import { useEffect, useRef, useState } from 'react'
import { FileWarning, Loader2 } from 'lucide-react'

/**
 * Renderiza la primera página del PDF con pdf.js.
 *
 * Se usa pdf.js en lugar del visor nativo del navegador porque el visor
 * embebido no está disponible en todos los contextos (iframes, PWA, etc.).
 * La librería se carga de forma diferida para no penalizar el arranque.
 */
export default function PdfPreview({ blob }: { blob: Blob }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    let loadingTask: { destroy: () => Promise<void> } | null = null
    let worker: Worker | null = null

    const render = async () => {
      setStatus('loading')
      try {
        const pdfjs = await import('pdfjs-dist')
        const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?worker')
        worker = new workerModule.default()
        pdfjs.GlobalWorkerOptions.workerPort = worker

        const buffer = await blob.arrayBuffer()
        const task = pdfjs.getDocument({ data: new Uint8Array(buffer) })
        loadingTask = task
        const document = await task.promise
        if (cancelled) return

        const page = await document.getPage(1)
        const canvas = canvasRef.current
        if (!canvas || cancelled) return

        const container = canvas.parentElement
        const baseViewport = page.getViewport({ scale: 1 })
        const cssWidth = Math.max(240, container?.clientWidth ?? 360)
        const pixelRatio = Math.min(2, window.devicePixelRatio || 1)
        const viewport = page.getViewport({
          scale: (cssWidth / baseViewport.width) * pixelRatio,
        })

        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        canvas.style.width = '100%'
        canvas.style.height = 'auto'

        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas 2D no disponible')

        const params = {
          canvasContext: context,
          viewport,
          canvas,
        } as unknown as Parameters<typeof page.render>[0]

        const timeout = new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('Tiempo de espera agotado')), 15000)
        })

        await Promise.race([page.render(params).promise, timeout])
        if (!cancelled) setStatus('ready')
      } catch (error) {
        console.error('No se pudo renderizar el PDF', error)
        if (!cancelled) setStatus('error')
      }
    }

    void render()

    return () => {
      cancelled = true
      void loadingTask?.destroy()
      try {
        worker?.terminate()
      } catch {
        // El worker pudo haber sido cerrado por pdf.js.
      }
    }
  }, [blob])

  if (status === 'error') {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 bg-slate-100 text-muted">
        <FileWarning className="size-8 text-slate-300" />
        <p className="text-xs">Vista previa no disponible</p>
        <p className="text-[0.65rem]">Descarga el archivo para visualizarlo</p>
      </div>
    )
  }

  return (
    <div className="relative h-64 overflow-hidden bg-slate-200/70">
      {status === 'loading' ? (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-100 text-muted">
          <Loader2 className="size-5 animate-spin text-brand" />
          <p className="text-[0.7rem]">Generando vista previa…</p>
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        className={status === 'ready' ? 'block w-full' : 'hidden'}
        aria-label="Vista previa del documento PDF"
      />
      {status === 'ready' ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-900/25 to-transparent" />
      ) : null}
    </div>
  )
}
