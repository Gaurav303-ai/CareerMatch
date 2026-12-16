import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, FileClock, ArrowUpRight, FileText } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { demoAnalysis } from '../data/mockAnalysisData.js'
import { mockHistory } from '../data/mockHistoryData.js'

function scoreStyle(score) {
  if (score >= 80) return 'bg-emerald-50 text-emerald-700'
  if (score >= 65) return 'bg-indigo-50 text-indigo-700'
  return 'bg-amber-50 text-amber-700'
}

export default function AnalysisHistory() {
  const [query, setQuery] = useState('')
  const [scoreFilter, setScoreFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const records = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return mockHistory.filter((record) => {
      const matchesQuery =
        !normalizedQuery ||
        record.resumeFilename.toLowerCase().includes(normalizedQuery) ||
        record.jobTitle.toLowerCase().includes(normalizedQuery)
      const matchesScore =
        scoreFilter === 'all' ||
        (scoreFilter === 'strong' && record.score >= 80) ||
        (scoreFilter === 'good' && record.score >= 65 && record.score < 80) ||
        (scoreFilter === 'developing' && record.score < 65)
      return matchesQuery && matchesScore
    })
  }, [query, scoreFilter])

  function viewResult(record) {
    setIsLoading(true)
    window.setTimeout(() => {
      navigate('/analysis', {
        state: {
          analysis: {
            ...demoAnalysis,
            id: record.id,
            resumeFilename: record.resumeFilename,
            jobTitle: record.jobTitle,
            score: record.score,
            date: record.date,
          },
        },
      })
    }, 250)
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">Your workspace</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">Analysis History</h1>
          <p className="mt-1 text-sm text-slate-500">Review your previous sample resume evaluations.</p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 sm:self-auto"
        >
          <FileClock size={15} /> New analysis
        </Link>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
        <FileText size={15} className="mt-0.5 shrink-0" />
        <p>
          <strong>Sample history:</strong> these demonstration records are stored in the frontend only. Nothing
          is saved to a backend.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">Previous analyses</h2>
            <p className="mt-0.5 text-xs text-slate-500">{records.length} results</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search resume or job title"
                aria-label="Search analysis history"
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 sm:w-64"
              />
            </label>
            <label className="relative flex items-center">
              <SlidersHorizontal size={14} className="pointer-events-none absolute left-3 text-slate-400" />
              <select
                aria-label="Filter by match score"
                value={scoreFilter}
                onChange={(event) => setScoreFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-xs text-slate-700 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 sm:w-40"
              >
                <option value="all">All scores</option>
                <option value="strong">Strong · 80+</option>
                <option value="good">Good · 65–79</option>
                <option value="developing">Developing · under 65</option>
              </select>
            </label>
          </div>
        </div>

        {isLoading && (
          <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-indigo-700">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            Loading sample result…
          </div>
        )}

        {!isLoading && records.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[690px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th scope="col" className="px-5 py-3.5">Resume filename</th>
                    <th scope="col" className="px-5 py-3.5">Job title</th>
                    <th scope="col" className="px-5 py-3.5">Match score</th>
                    <th scope="col" className="px-5 py-3.5">Analysis date</th>
                    <th scope="col" className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((record) => (
                    <tr key={record.id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4 text-sm font-medium text-slate-900">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                            <FileText size={15} />
                          </span>
                          {record.resumeFilename}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-700">{record.jobTitle}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${scoreStyle(record.score)}`}>
                          {record.score} / 100
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{record.date}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => viewResult(record)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                        >
                          View results <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
              Showing {records.length} of {mockHistory.length} sample records
            </div>
          </>
        )}

        {!isLoading && records.length === 0 && (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Search size={20} />
            </span>
            <h3 className="text-sm font-semibold text-slate-800">No analyses found</h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
              Try a different search or clear the score filter to see sample results.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setScoreFilter('all')
              }}
              className="mt-4 rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
