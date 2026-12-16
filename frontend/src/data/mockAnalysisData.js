export const demoAnalysis = {
  id: 'demo-analysis',
  resumeFilename: 'Jordan_Lee_Frontend_Resume.pdf',
  jobTitle: 'Senior React & TypeScript Engineer',
  score: 82,
  date: 'Dec 16, 2026',
  categories: [
    { name: 'Technical Skills', score: 88, color: '#4f46e5' },
    { name: 'Experience Alignment', score: 84, color: '#6366f1' },
    { name: 'Quantified Impact', score: 72, color: '#818cf8' },
    { name: 'Role Keywords', score: 80, color: '#a5b4fc' },
  ],
  matchedSkills: [
    { name: 'React 18', score: 95 },
    { name: 'TypeScript', score: 92 },
    { name: 'Tailwind CSS', score: 90 },
    { name: 'REST APIs & Axios', score: 86 },
    { name: 'Design systems', score: 84 },
    { name: 'Accessibility', score: 78 },
  ],
  missingSkills: [
    'Playwright E2E Testing',
    'CI/CD Pipeline Ownership',
    'WCAG 2.1 AA Accessibility',
  ],
  requirement:
    '3+ years building production React & TypeScript web applications',
  evidence:
    'Led frontend architecture for a SaaS analytics portal using React 18, TypeScript, and Tailwind CSS serving 18k monthly users.',
  recommendations: [
    'Add a specific example of end-to-end testing, especially with Playwright.',
    'Describe your role in maintaining or improving CI/CD workflows.',
    'Include measurable accessibility improvements and the standards you followed.',
  ],
}

export function analysisForSubmission({ resumeFilename, jobTitle }) {
  return {
    ...demoAnalysis,
    id: `demo-${Date.now()}`,
    resumeFilename,
    jobTitle,
    date: new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date()),
  }
}
