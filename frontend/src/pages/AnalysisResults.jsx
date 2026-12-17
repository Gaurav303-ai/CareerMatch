// import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
// import {
//   ArrowLeft,
//   ArrowRight,
//   Check,
//   CircleHelp,
//   FileText,
//   Lightbulb,
//   Sparkles,
//   X,
// } from 'lucide-react'
// import { Link, useLocation } from 'react-router-dom'
// import { demoAnalysis } from '../data/mockAnalysisData.js'

// function ScoreRing({ score }) {
//   return (
//     <div className="relative h-40 w-40 shrink-0">
//       <ResponsiveContainer width="100%" height="100%">
//         <PieChart>
//           <Pie
//             data={[{ value: score }, { value: 100 - score }]}
//             dataKey="value"
//             startAngle={90}
//             endAngle={-270}
//             innerRadius={66}
//             outerRadius={76}
//             stroke="none"
//             isAnimationActive={false}
//           >
//             <Cell fill="#4f46e5" />
//             <Cell fill="#e0e7ff" />
//           </Pie>
//           <Tooltip formatter={(value) => [`${value}%`, 'Match']} />
//         </PieChart>
//       </ResponsiveContainer>
//       <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
//         <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900">{score}</span>
//         <span className="text-xs font-medium text-slate-400">out of 100</span>
//       </div>
//     </div>
//   )
// }

// function ScoreLabel({ score }) {
//   if (score >= 80) return 'Strong match'
//   if (score >= 65) return 'Good potential'
//   return 'Room to grow'
// }

// export default function AnalysisResults() {
//   const location = useLocation()
//   const analysis = location.state?.analysis ?? demoAnalysis

//   return (
//     <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
//       <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
//         <div>
//           <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">Sample data preview</p>
//           <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">Analysis Results</h1>
//           <p className="mt-1 text-sm text-slate-500">A demo resume-to-role match breakdown.</p>
//         </div>
//         <Link
//           to="/"
//           className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 sm:self-auto"
//         >
//           <ArrowLeft size={16} /> Back to Dashboard
//         </Link>
//       </div>

//       <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
//         <CircleHelp size={16} className="mt-0.5 shrink-0" />
//         <p>
//           <strong>Demo results:</strong> scores and recommendations are sample content, not an actual AI
//           assessment. Your selected filename is shown for preview only.
//         </p>
//       </div>

//       <section className="grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 md:grid-cols-[auto_1fr] md:items-center">
//         <ScoreRing score={analysis.score ?? 0} />
//         <div className="min-w-0">
//           <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Overall match overview</p>
//           <div className="mt-1 flex flex-wrap items-center gap-3">
//             <h2 className="font-display text-xl font-bold text-slate-900">{analysis.jobTitle}</h2>
//             <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
//               <Check size={13} className="mr-1 inline" /> <ScoreLabel score={analysis.score ?? 0} />
//             </span>
//           </div>
//           <p className="mt-1 text-xs text-slate-500">
//             Resume: {analysis.resumeFilename} <span className="mx-1.5">·</span> {analysis.date}
//           </p>
//           <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
//             {analysis.categories.map((category) => (
//               <div key={category.name} className="rounded-xl bg-slate-50 px-3 py-3">
//                 <div className="mb-2 flex items-center justify-between gap-2">
//                   <p className="text-[11px] font-medium text-slate-500">{category.name}</p>
//                   <span className="text-xs font-bold text-slate-800">{category.score}%</span>
//                 </div>
//                 <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
//                   <div
//                     className="h-full rounded-full"
//                     style={{ width: `${category.score}%`, backgroundColor: category.color }}
//                   />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <div className="grid gap-5 lg:grid-cols-2">
//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//           <div className="mb-4 flex items-center justify-between gap-3">
//             <div>
//               <h3 className="font-display text-base font-bold text-slate-900">Matched Skills</h3>
//               <p className="mt-1 text-xs text-slate-500">Skills demonstrated in the sample resume</p>
//             </div>
//             <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
//               {analysis.matchedSkills.length} matched
//             </span>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             {analysis.matchedSkills.map((skill) => (
//               <span
//                 key={skill.name}
//                 className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50/70 px-2.5 py-2 text-xs font-medium text-emerald-800"
//               >
//                 <Check size={13} /> {skill.name} <span className="text-emerald-600">· {skill.score}%</span>
//               </span>
//             ))}
//           </div>
//         </section>

//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//           <div className="mb-4 flex items-center justify-between gap-3">
//             <div>
//               <h3 className="font-display text-base font-bold text-slate-900">Missing or Weakly Evidenced</h3>
//               <p className="mt-1 text-xs text-slate-500">Areas to strengthen in a future application</p>
//             </div>
//             <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
//               {analysis.missingSkills.length} gaps
//             </span>
//           </div>
//           <div className="space-y-2.5">
//             {analysis.missingSkills.map((skill) => (
//               <div key={skill} className="flex items-center gap-2.5 text-sm text-slate-700">
//                 <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-50 text-amber-600">
//                   <X size={14} />
//                 </span>
//                 {skill}
//               </div>
//             ))}
//           </div>
//         </section>
//       </div>

//       <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
//         <h3 className="mb-4 font-display text-base font-bold text-slate-900">
//           Relevant Resume Evidence & Recommendations
//         </h3>
//         <div className="grid gap-5 lg:grid-cols-2">
//           <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
//             <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-700">
//               <FileText size={15} /> Requirement: {analysis.requirement}
//             </div>
//             <blockquote className="border-l-2 border-indigo-300 pl-3 text-sm leading-relaxed text-slate-700">
//               “{analysis.evidence}”
//             </blockquote>
//             <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
//               <Check size={14} /> Strong match · Demo evidence
//             </p>
//           </div>
//           <div>
//             <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
//               <Lightbulb size={17} className="text-amber-500" /> Recommendations
//             </div>
//             <ul className="space-y-2.5">
//               {analysis.recommendations.map((recommendation) => (
//                 <li key={recommendation} className="flex gap-2.5 text-sm leading-relaxed text-slate-600">
//                   <Sparkles size={14} className="mt-1 shrink-0 text-indigo-500" />
//                   {recommendation}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </div>
//       </section>

//       <div className="flex justify-end pb-3">
//         <Link
//           to="/"
//           className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
//         >
//           Run another demo <ArrowRight size={15} />
//         </Link>
//       </div>
//     </main>
//   )
// }

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  ArrowLeft,
  Check,
  FileText,
  Lightbulb,
  Sparkles,
  X,
  CircleHelp,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

function ScoreRing({ score }) {
  return (
    <div className="relative h-40 w-40 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[{ value: score }, { value: 100 - score }]}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
            innerRadius={66}
            outerRadius={76}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill="#4f46e5" />
            <Cell fill="#e0e7ff" />
          </Pie>
          <Tooltip formatter={(value) => [`${value}%`, 'Match']} />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-extrabold tracking-tight text-slate-900">
          {score}
        </span>
        <span className="text-xs font-medium text-slate-400">out of 100</span>
      </div>
    </div>
  )
}

function ScoreLabel({ score }) {
  if (score >= 80) return 'Strong match'
  if (score >= 65) return 'Good potential'
  return 'Room to grow'
}

function RequirementCard({ requirement, status }) {
  const styles = {
    matched: 'border-emerald-100 bg-emerald-50/70 text-emerald-800',
    partial: 'border-amber-100 bg-amber-50/70 text-amber-800',
    missing: 'border-rose-100 bg-rose-50/70 text-rose-800',
  }

  const icons = {
    matched: <Check size={13} />,
    partial: <CircleHelp size={13} />,
    missing: <X size={13} />,
  }

  return (
    <div className={`rounded-lg border px-3 py-2.5 text-xs ${styles[status]}`}>
      <div className="flex items-center gap-2 font-medium">
        {icons[status]}
        {requirement.requirement}
      </div>
      <p className="mt-1 text-[11px] opacity-75">
        {requirement.category}
      </p>
    </div>
  )
}

export default function AnalysisResults() {
  const location = useLocation()
  const analysis = location.state?.analysis
  const jobTitle = location.state?.jobTitle
  const resumeFilename = location.state?.resumeFilename

  if (!analysis) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          No analysis available
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Upload your resume and submit a job description to generate an analysis.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </main>
    )
  }

  const score = Math.max(
    0,
    Math.min(100, Number(analysis.overall_score ?? 0)),
  )

  const requirements = analysis.result?.requirements ?? []
  const summary = analysis.result?.summary ?? {}

  const matched = requirements.filter(
    (item) => item.match_status === 'matched',
  )
  const partial = requirements.filter(
    (item) => item.match_status === 'partial',
  )
  const missing = requirements.filter(
    (item) => item.match_status === 'missing',
  )

  const categoryMap = {}

  requirements.forEach((item) => {
    if (!categoryMap[item.category]) {
      categoryMap[item.category] = {
        total: 0,
        points: 0,
      }
    }

    categoryMap[item.category].total += 1
    categoryMap[item.category].points +=
      item.match_status === 'matched'
        ? 1
        : item.match_status === 'partial'
          ? 0.5
          : 0
  })

  const categories = Object.entries(categoryMap).map(
    ([name, data]) => ({
      name,
      score: Math.round((data.points / data.total) * 100),
    }),
  )

  const evidenceItems = requirements.filter(
    (item) => item.evidence_text,
  )

  const recommendations = [
    ...new Set(
      requirements
        .filter((item) => item.match_status !== 'matched')
        .map((item) => item.explanation)
        .filter(Boolean),
    ),
  ]

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
            AI-powered assessment
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Analysis Results
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your resume-to-job-description match breakdown.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 sm:self-auto"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs leading-relaxed text-indigo-900">
        <CircleHelp size={16} className="mt-0.5 shrink-0" />
        <p>
          This score represents requirement coverage based on the available
          resume evidence. It is not a hiring probability.
        </p>
      </div>

      <section className="grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 md:grid-cols-[auto_1fr] md:items-center">
        <ScoreRing score={score} />

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Overall match overview
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {jobTitle || 'Job Analysis'}
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Check size={13} className="mr-1 inline" />
              <ScoreLabel score={score} />
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Resume: {resumeFilename || 'Uploaded resume'}
            <span className="mx-1.5">·</span>
            {analysis.created_at
              ? new Date(analysis.created_at).toLocaleString()
              : ''}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categories.map((category) => (
              <div
                key={category.name}
                className="rounded-xl bg-slate-50 px-3 py-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-medium capitalize text-slate-500">
                    {category.name}
                  </p>
                  <span className="text-xs font-bold text-slate-800">
                    {category.score}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${category.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900">
              Matched
            </h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {matched.length}
            </span>
          </div>
          <div className="space-y-2">
            {matched.length ? matched.map((item, index) => (
              <RequirementCard
                key={`${item.requirement}-${index}`}
                requirement={item}
                status="matched"
              />
            )) : (
              <p className="text-xs text-slate-400">No matched requirements.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900">
              Partially matched
            </h3>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              {partial.length}
            </span>
          </div>
          <div className="space-y-2">
            {partial.length ? partial.map((item, index) => (
              <RequirementCard
                key={`${item.requirement}-${index}`}
                requirement={item}
                status="partial"
              />
            )) : (
              <p className="text-xs text-slate-400">No partial requirements.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900">
              Missing
            </h3>
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
              {missing.length}
            </span>
          </div>
          <div className="space-y-2">
            {missing.length ? missing.map((item, index) => (
              <RequirementCard
                key={`${item.requirement}-${index}`}
                requirement={item}
                status="missing"
              />
            )) : (
              <p className="text-xs text-slate-400">No missing requirements.</p>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 font-display text-base font-bold text-slate-900">
          Relevant Resume Evidence & Explanations
        </h3>

        {evidenceItems.length ? (
          <div className="space-y-4">
            {evidenceItems.map((item, index) => (
              <div
                key={`${item.requirement}-${index}`}
                className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                    <FileText size={15} />
                    {item.requirement}
                  </div>
                  <span className="text-[11px] font-medium capitalize text-slate-500">
                    {item.category} · {item.match_status}
                  </span>
                </div>

                <blockquote className="border-l-2 border-indigo-300 pl-3 text-sm leading-relaxed text-slate-700">
                  “{item.evidence_text}”
                </blockquote>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No direct resume evidence was returned for these requirements.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Lightbulb size={17} className="text-amber-500" />
          Areas to improve
        </div>

        {recommendations.length ? (
          <ul className="space-y-2.5">
            {recommendations.map((recommendation, index) => (
              <li
                key={index}
                className="flex gap-2.5 text-sm leading-relaxed text-slate-600"
              >
                <Sparkles size={14} className="mt-1 shrink-0 text-indigo-500" />
                {recommendation}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">
            All evaluated requirements have supporting matches.
          </p>
        )}
      </section>

      <div className="flex justify-end pb-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
        >
          Run another analysis
        </Link>
      </div>
    </main>
  )
}
