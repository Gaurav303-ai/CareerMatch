// import { useState } from 'react'
// import { AlertCircle, Check, UploadCloud } from 'lucide-react'
// import { useForm, useWatch } from 'react-hook-form'
// import FileDropzone from '../components/FileDropzone.jsx'
// import { uploadResume } from '../services/resumeUploadService.js'

// const inputClass =
//   'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50'

// function StepHeading({ number, eyebrow, title, description }) {
//   return (
//     <div className="mb-5 flex items-start gap-3">
//       <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
//         {number}
//       </span>
//       <div>
//         <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600">{eyebrow}</p>
//         <h2 className="mt-1 font-display text-lg font-bold text-slate-900">{title}</h2>
//         <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{description}</p>
//       </div>
//     </div>
//   )
// }

// export default function Dashboard() {
//   const [resumeFile, setResumeFile] = useState(null)
//   const [resumeError, setResumeError] = useState('')
//   const [isUploading, setIsUploading] = useState(false)
//   const [uploadError, setUploadError] = useState('')
//   const [uploadedResume, setUploadedResume] = useState(null)
//   const { register, control } = useForm({
//     defaultValues: {
//       jobTitle: '',
//       companyName: '',
//       jobDescription: '',
//     },
//   })
//   const jobDescription = useWatch({ control, name: 'jobDescription' }) ?? ''
//   const canUpload = Boolean(resumeFile) && !isUploading

//   function acceptResume(file, error) {
//     setResumeError(error)
//     if (file) {
//       setResumeFile(file)
//       setUploadError('')
//       setUploadedResume(null)
//     }
//   }

//   async function onSubmit(event) {
//     event.preventDefault()
//     if (isUploading) return
//     if (!resumeFile) {
//       setUploadError('Choose a resume PDF before uploading.')
//       return
//     }

//     setUploadError('')
//     setUploadedResume(null)
//     setIsUploading(true)
//     try {
//       const result = await uploadResume(resumeFile)
//       setUploadedResume(result)
//     } catch (error) {
//       setUploadError(
//         error instanceof Error ? error.message : 'Resume upload failed. Please try again.',
//       )
//     } finally {
//       setIsUploading(false)
//     }
//   }

//   return (
//     <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
//       <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
//         <div>
//           <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">Workspace</p>
//           <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
//             Career Match
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             Add your resume and the role details you are targeting.
//           </p>
//         </div>
//       </div>

//       <form className="space-y-5" onSubmit={onSubmit} noValidate>
//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//           <StepHeading
//             number="1"
//             eyebrow="Candidate resume"
//             title="Resume Upload"
//             description="Choose a PDF resume to save it to your CareerMatch workspace."
//           />
//           <FileDropzone
//             label="your resume"
//             file={resumeFile}
//             onFile={acceptResume}
//             onRemove={() => {
//               setResumeFile(null)
//               setResumeError('')
//               setUploadError('')
//               setUploadedResume(null)
//             }}
//           />
//           {resumeError && <p className="mt-2 text-xs font-medium text-rose-600">{resumeError}</p>}
//           {resumeFile && (
//             <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
//               <Check size={14} />{' '}
//               {uploadedResume ? 'PDF uploaded successfully.' : 'PDF selected and ready to upload.'}
//             </p>
//           )}
//         </section>

//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//           <StepHeading
//             number="2"
//             eyebrow="Target position"
//             title="Job Details"
//             description="Provide the role information you want to use for your career match."
//           />
//           <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//             <div>
//               <label htmlFor="jobTitle" className="mb-2 block text-sm font-semibold text-slate-800">
//                 Job title <span className="text-rose-500" aria-hidden="true">*</span>
//               </label>
//               <input
//                 id="jobTitle"
//                 {...register('jobTitle', { required: true, maxLength: 120 })}
//                 className={inputClass}
//                 placeholder="e.g. Senior Product Designer"
//                 maxLength={120}
//                 required
//               />
//             </div>
//             <div>
//               <label htmlFor="companyName" className="mb-2 block text-sm font-semibold text-slate-800">
//                 Company name <span className="font-normal text-slate-400">(optional)</span>
//               </label>
//               <input
//                 id="companyName"
//                 {...register('companyName', { maxLength: 255 })}
//                 className={inputClass}
//                 placeholder="e.g. Acme Inc."
//                 maxLength={255}
//               />
//             </div>
//           </div>
//           <div className="mt-5">
//             <label htmlFor="jobDescription" className="mb-2 block text-sm font-semibold text-slate-800">
//               Job description <span className="text-rose-500" aria-hidden="true">*</span>
//             </label>
//             <textarea
//               id="jobDescription"
//               {...register('jobDescription', { required: true, maxLength: 15000 })}
//               rows={7}
//               maxLength={15000}
//               required
//               className={`${inputClass} resize-y leading-relaxed`}
//               placeholder="Paste the job responsibilities, qualifications, and requirements..."
//             />
//             <div className="mt-1.5 flex justify-end text-[11px] text-slate-400">
//               <span>{jobDescription.length.toLocaleString()} / 15,000</span>
//             </div>
//           </div>
//         </section>

//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//           <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//             <StepHeading
//               number="3"
//               eyebrow="Submit"
//               title="Upload Resume"
//               description="Upload your selected resume PDF."
//             />
//             <button
//               type="submit"
//               disabled={!canUpload}
//               className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-400 disabled:shadow-none sm:self-center"
//             >
//               {isUploading ? (
//                 <>
//                   <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
//                   Uploading resume…
//                 </>
//               ) : (
//                 <>
//                   <UploadCloud size={16} /> Upload Resume
//                 </>
//               )}
//             </button>
//           </div>
//           {uploadError && (
//             <p role="alert" className="-mt-1 flex items-center gap-2 text-sm text-rose-600">
//               <AlertCircle size={15} /> {uploadError}
//             </p>
//           )}
//           {uploadedResume && (
//             <div
//               role="status"
//               className="-mt-1 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
//             >
//               <p className="flex items-center gap-2 font-semibold">
//                 <Check size={16} /> Resume uploaded successfully
//               </p>
//               <p className="mt-1 text-xs">
//                 {uploadedResume.filename} · ID {uploadedResume.id}
//               </p>
//               <p className="mt-0.5 text-xs">
//                 Saved {new Date(uploadedResume.created_at).toLocaleString()}
//               </p>
//             </div>
//           )}
//           {!resumeFile && !uploadError && !uploadedResume && (
//             <p className="-mt-1 text-xs text-slate-400">
//               Select a valid resume PDF to enable upload.
//             </p>
//           )}
//         </section>
//       </form>
//     </main>
//   )
// }

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Check, UploadCloud } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import FileDropzone from '../components/FileDropzone.jsx'

import {
  uploadResume,
  processResume,
} from '../services/resumeUploadService.js'

import {
  createJobDescription,
  processJobDescription,
} from '../services/jobDescriptionService.js'

import { runAnalysis } from '../services/analysisService.js'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50'

function StepHeading({ number, eyebrow, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
        {number}
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
          {eyebrow}
        </p>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
          {title}
        </h2>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()

  const [resumeFile, setResumeFile] = useState(null)
  const [resumeError, setResumeError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadedResume, setUploadedResume] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')

  const { register, control, handleSubmit } = useForm({
    defaultValues: {
      jobTitle: '',
      companyName: '',
      jobDescription: '',
    },
  })

  const jobDescription = useWatch({
    control,
    name: 'jobDescription',
  }) ?? ''

  const canUpload = Boolean(resumeFile) && !isUploading

  function acceptResume(file, error) {
    setResumeError(error)

    if (file) {
      setResumeFile(file)
      setUploadError('')
      setUploadedResume(null)
      setStatusMessage('')
    }
  }

  async function onSubmit(data) {
    if (isUploading) return

    if (!resumeFile) {
      setUploadError('Choose a resume PDF before uploading.')
      return
    }

    setUploadError('')
    setUploadedResume(null)
    setStatusMessage('')
    setIsUploading(true)

    try {
      // Step 1: Upload resume
      setStatusMessage('Uploading resume...')

      const resume = await uploadResume(resumeFile)
      setUploadedResume(resume)

      // Step 2: Process resume
      setStatusMessage('Extracting text and generating resume embeddings...')

      await processResume(resume.id)

      // Step 3: Create job description
      setStatusMessage('Saving job description...')

      const job = await createJobDescription({
        title: data.jobTitle,
        company: data.companyName,
        description: data.jobDescription,
      })

      // Step 4: Process job description
      setStatusMessage('Extracting job requirements and generating embeddings...')

      await processJobDescription(job.id)

      // Step 5: Run analysis
      setStatusMessage('Matching resume with job requirements...')

      const analysis = await runAnalysis({
        resumeId: resume.id,
        jobId: job.id,
      })

      // Step 6: Navigate to results
      navigate('/analysis', {
        state: {
          analysis,
          jobTitle: data.jobTitle,
          resumeFilename: resume.filename,
        },
      })
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Analysis failed. Please try again.',
      )
      setStatusMessage('')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
            Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Career Match
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add your resume and the role details you are targeting.
          </p>
        </div>
      </div>

      <form
        className="space-y-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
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
              setStatusMessage('')
            }}
          />

          {resumeError && (
            <p className="mt-2 text-xs font-medium text-rose-600">
              {resumeError}
            </p>
          )}

          {resumeFile && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check size={14} />
              {uploadedResume
                ? 'PDF uploaded successfully.'
                : 'PDF selected and ready to upload.'}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <StepHeading
            number="2"
            eyebrow="Target position"
            title="Job Details"
            description="Provide the role information you want to use for your career match."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="jobTitle"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Job title <span className="text-rose-500">*</span>
              </label>
              <input
                id="jobTitle"
                {...register('jobTitle', {
                  required: 'Job title is required.',
                  maxLength: 120,
                })}
                className={inputClass}
                placeholder="e.g. Senior Product Designer"
                maxLength={120}
                required
              />
            </div>

            <div>
              <label
                htmlFor="companyName"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Company name{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="companyName"
                {...register('companyName', { maxLength: 255 })}
                className={inputClass}
                placeholder="e.g. Acme Inc."
                maxLength={255}
              />
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="jobDescription"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Job description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="jobDescription"
              {...register('jobDescription', {
                required: 'Job description is required.',
                maxLength: 15000,
              })}
              rows={7}
              maxLength={15000}
              required
              className={`${inputClass} resize-y leading-relaxed`}
              placeholder="Paste the job responsibilities, qualifications, and requirements..."
            />

            <div className="mt-1.5 flex justify-end text-[11px] text-slate-400">
              <span>{jobDescription.length.toLocaleString()} / 15,000</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <StepHeading
              number="3"
              eyebrow="Submit"
              title="Run Resume Analysis"
              description="We'll process your resume and job description, then calculate your match score."
            />

            <button
              type="submit"
              disabled={!canUpload}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-400 disabled:shadow-none sm:self-center"
            >
              {isUploading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Processing...
                </>
              ) : (
                <>
                  <UploadCloud size={16} />
                  Run Analysis
                </>
              )}
            </button>
          </div>

          {statusMessage && (
            <p
              role="status"
              className="mb-3 -mt-1 text-sm font-medium text-indigo-700"
            >
              {statusMessage}
            </p>
          )}

          {uploadError && (
            <p
              role="alert"
              className="-mt-1 flex items-center gap-2 text-sm text-rose-600"
            >
              <AlertCircle size={15} />
              {uploadError}
            </p>
          )}

          {uploadedResume && (
            <div
              role="status"
              className="-mt-1 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <p className="flex items-center gap-2 font-semibold">
                <Check size={16} />
                Resume uploaded successfully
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
              Select a valid resume PDF to enable analysis.
            </p>
          )}
        </section>
      </form>
    </main>
  )
}
