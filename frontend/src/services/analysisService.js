
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

function getErrorMessage(detail) {
  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg)
      .filter(Boolean)
      .join('; ')
  }

  return ''
}

export async function runAnalysis({ resumeId, jobId }) {
  if (!API_BASE_URL) {
    throw new Error('Analysis API is not configured. Set VITE_API_BASE_URL and restart Vite.')
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}/analyses/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resume_id: resumeId,
        job_id: jobId,
      }),
    })
  } catch {
    throw new Error('Could not reach the CareerMatch API. Check the backend server and API URL.')
  }

  let result

  try {
    result = await response.json()
  } catch {
    if (!response.ok) {
      throw new Error(`Analysis failed with HTTP ${response.status}.`)
    }

    throw new Error('The CareerMatch API returned an unreadable response.')
  }

  if (!response.ok) {
    const detail = getErrorMessage(result?.detail)
    throw new Error(detail || `Analysis failed with HTTP ${response.status}.`)
  }

  return result
}
