import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react'

const MAX_FILE_BYTES = 10 * 1024 * 1024

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileDropzone({ label, file, onFile, onRemove, compact = false }) {
  const onDrop = useCallback(
    (acceptedFiles, rejections) => {
      if (acceptedFiles.length) {
        onFile(acceptedFiles[0], '')
        return
      }

      const rejection = rejections[0]
      if (rejection?.errors.some((error) => error.code === 'file-too-large')) {
        onFile(null, 'Files must be 10 MB or smaller.')
      } else if (rejection) {
        onFile(null, 'Choose a PDF file to continue.')
      }
    },
    [onFile],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_FILE_BYTES,
    multiple: false,
    noClick: true,
    noKeyboard: true,
  })

  return (
    <div>
      <div
        {...getRootProps({
          className: `rounded-2xl border-2 border-dashed transition ${
            isDragActive ? 'border-indigo-400 bg-indigo-50/70' : 'border-slate-200 bg-slate-50/70'
          } ${compact ? 'p-4' : 'p-5 sm:p-6'}`,
        })}
      >
        <input {...getInputProps({ 'aria-label': label })} />
        {file ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <FileText size={21} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatBytes(file.size)} · PDF document
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-1 sm:pl-0">
              <button
                type="button"
                onClick={open}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:text-indigo-700"
              >
                <RefreshCw size={13} /> Replace
              </button>
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-600"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <UploadCloud size={21} />
            </span>
            <p className="text-sm font-semibold text-slate-800">
              {isDragActive ? 'Drop your PDF here' : `Drag and drop ${label.toLowerCase()} here`}
            </p>
            <p className="mt-1 text-xs text-slate-500">PDF only · Up to 10 MB</p>
            <button
              type="button"
              onClick={open}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-indigo-200 hover:text-indigo-700"
            >
              Browse files
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
