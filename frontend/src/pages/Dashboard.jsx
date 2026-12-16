import { useState } from 'react'
import { AlertCircle, Check, FileText, UploadCloud } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import FileDropzone from '../components/FileDropzone.jsx'
import { uploadResume } from '../services/resumeUploadService.js'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50'

function StepHeading({ number, eyebrow, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
        {number}
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600">{eyebrow}</p>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{description}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeError, setResumeError] = useState('')
  const [jobFile, setJobFile] = useState(null)
  const [jobFileError, setJobFileError] = useState('')
  const [jobMethod, setJobMethod] = useState('text')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadedResume, setUploadedResume] = useState(null)
  const { register, control } = useForm({
    defaultValues: { jobTitle: '', jobDescription: '' },
  })
  const jobDescription = useWatch({ control, name: 'jobDescription' }) ?? ''
  const canUpload = Boolean(resumeFile) && !isUploading

  function acceptResume(file, error) {
    setResumeError(error)
    if (file) {
      setResumeFile(file)
      setUploadError('')
      setUploadedResume(null)
    }
  }

  function acceptJobFile(file, error) {
    setJobFileError(error)
    if (file) setJobFile(file)
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (isUploading) return
    if (!resumeFile) {
      setUploadError('Choose a resume PDF before uploading.')
      return
    }

    setUploadError('')
    setUploadedResume(null)
    setIsUploading(true)
    try {
      const result = await uploadResume(resumeFile)
      setUploadedResume(result)
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Resume upload failed. Please try again.',
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">Workspace</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Resume Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Compare your resume against a target role.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
          <AlertCircle size={14} />
          PDF upload · job analysis is not enabled yet
        </div>
      </div>

      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <StepHeading
            number="1"
            eyebrow="Candidate resume"
            title="Resume Upload"
            description="Choose a PDF resume to save it to your CareerMatch workspace."
          />
          <FileDropzone
            label="your resume"
            file={resumeFile}
            onFile={acceptResume}
            onRemove={() => {
              setResumeFile(null)
              setResumeError('')
              setUploadError('')
              setUploadedResume(null)
            }}
          />
          {resumeError && <p className="mt-2 text-xs font-medium text-rose-600">{resumeError}</p>}
          {resumeFile && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check size={14} />{' '}
              {uploadedResume ? 'PDF uploaded successfully.' : 'PDF selected and ready to upload.'}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <StepHeading
            number="2"
            eyebrow="Target role"
            title="Job Description"
            description="Enter the role details or select a PDF. Only one method is needed."
          />
          <div className="mb-5 inline-flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Job description method">
            <button
              type="button"
              role="tab"
              aria-selected={jobMethod === 'text'}
              onClick={() => setJobMethod('text')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                jobMethod === 'text' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Enter manually
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={jobMethod === 'pdf'}
              onClick={() => setJobMethod('pdf')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                jobMethod === 'pdf' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Upload PDF
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
            <div>
              <label htmlFor="jobTitle" className="mb-2 block text-sm font-semibold text-slate-800">
                Job title
              </label>
              <input
                id="jobTitle"
                {...register('jobTitle')}
                className={inputClass}
                placeholder="e.g. Senior Product Designer"
                maxLength={120}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                {jobMethod === 'text' ? 'Job description & requirements' : 'Job description PDF'}
              </label>
              {jobMethod === 'text' ? (
                <>
                  <textarea
                    {...register('jobDescription')}
                    rows={5}
                    maxLength={5000}
                    className={`${inputClass} resize-y leading-relaxed`}
                    placeholder="Paste the role responsibilities, qualifications, and skills here..."
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
                    <span>At least 20 characters</span>
                    <span>{jobDescription.length} / 5,000</span>
                  </div>
                </>
              ) : (
                <>
                  <FileDropzone
                    label="job description"
                    file={jobFile}
                    onFile={acceptJobFile}
                    onRemove={() => {
                      setJobFile(null)
                      setJobFileError('')
                    }}
                    compact
                  />
                  {jobFileError && (
                    <p className="mt-2 text-xs font-medium text-rose-600">{jobFileError}</p>
                  )}
                  {jobFile && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <FileText size={13} /> PDF selected for the demo.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <StepHeading
              number="3"
              eyebrow="Save resume"
              title="Upload Resume"
              description="Save the selected PDF to your private resume storage. Analysis is not performed."
            />
            <button
              type="submit"
              disabled={!canUpload}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-400 disabled:shadow-none sm:self-center"
            >
              {isUploading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Uploading resume…
                </>
              ) : (
                <>
                  <UploadCloud size={16} /> Upload Resume
                </>
              )}
            </button>
          </div>
          {uploadError && (
            <p role="alert" className="-mt-1 flex items-center gap-2 text-sm text-rose-600">
              <AlertCircle size={15} /> {uploadError}
            </p>
          )}
          {uploadedResume && (
            <div
              role="status"
              className="-mt-1 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <p className="flex items-center gap-2 font-semibold">
                <Check size={16} /> Resume uploaded successfully
              </p>
              <p className="mt-1 text-xs">
                {uploadedResume.filename} · ID {uploadedResume.id}
              </p>
              <p className="mt-0.5 text-xs">
                Saved {new Date(uploadedResume.created_at).toLocaleString()}
              </p>
            </div>
          )}
          {!resumeFile && !uploadError && !uploadedResume && (
            <p className="-mt-1 text-xs text-slate-400">
              Select a valid resume PDF to enable upload.
            </p>
          )}
        </section>
      </form>
    </main>
  )
}
