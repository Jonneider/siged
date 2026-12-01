import { useRef, useState } from 'react'
import { FileText, UploadCloud, X } from 'lucide-react'
import { formatBytes } from '@/lib/utils'

const MAX_SIZE = 20 * 1024 * 1024
const ACCEPTED = '.pdf,.png,.jpg,.jpeg,.webp,.xlsx,.xls,.docx,.doc,.csv'

export default function FileDrop({
  file,
  existing,
  onChange,
}: {
  file: File | null
  existing?: { name: string; size: number } | null
  onChange: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  const accept = (files: FileList | null) => {
    const candidate = files?.[0]
    if (!candidate) return
    if (candidate.size > MAX_SIZE) {
      setError('El archivo supera el límite de 20 MB.')
      return
    }
    setError('')
    onChange(candidate)
  }

  const current = file ?? null
  const shownName = current?.name ?? existing?.name
  const shownSize = current?.size ?? existing?.size ?? 0

  if (shownName) {
    return (
      <div>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-brand shadow-sm">
            <FileText className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{shownName}</p>
            <p className="text-[0.7rem] text-muted">
              {formatBytes(shownSize)}
              {!current && existing ? ' · archivo actual' : ''}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => {
              onChange(null)
              if (inputRef.current) inputRef.current.value = ''
            }}
            aria-label="Quitar archivo"
          >
            <X className="size-4" />
          </button>
        </div>
        <button
          type="button"
          className="mt-2 text-xs font-semibold text-brand hover:underline"
          onClick={() => inputRef.current?.click()}
        >
          Reemplazar archivo
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={(event) => accept(event.target.files)}
        />
        {error ? <p className="mt-1 text-xs font-medium text-danger">{error}</p> : null}
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          accept(event.dataTransfer.files)
        }}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
          dragging
            ? 'border-brand bg-blue-50/60'
            : 'border-line bg-surface/50 hover:border-brand/50 hover:bg-blue-50/30'
        }`}
      >
        <span className="grid size-11 place-items-center rounded-xl bg-white text-brand shadow-sm">
          <UploadCloud className="size-5" />
        </span>
        <span className="text-sm font-semibold text-ink">
          Arrastra el archivo o haz clic para seleccionar
        </span>
        <span className="text-[0.7rem] text-muted">
          PDF, imágenes, Excel o Word · máximo 20 MB
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(event) => accept(event.target.files)}
      />
      {error ? <p className="mt-1 text-xs font-medium text-danger">{error}</p> : null}
    </div>
  )
}
