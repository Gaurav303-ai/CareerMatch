import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const AnalysisResults = lazy(() => import('./pages/AnalysisResults.jsx'))
const AnalysisHistory = lazy(() => import('./pages/AnalysisHistory.jsx'))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center text-sm text-slate-500" role="status">
            Loading workspace…
          </div>
        }
      >
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="analysis" element={<AnalysisResults />} />
            <Route path="history" element={<AnalysisHistory />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
