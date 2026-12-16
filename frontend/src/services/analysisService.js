import { analysisForSubmission } from '../data/mockAnalysisData.js'

export function runDemoAnalysis(input) {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(analysisForSubmission(input)), 850)
  })
}
