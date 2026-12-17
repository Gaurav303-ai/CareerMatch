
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

export async function createJobDescription(data) {
  if (!API_BASE_URL) {
    throw new Error('Job description API is not configured. Set VITE_API_BASE_URL and restart Vite.')
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}/job-descriptions/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: data.title,
        company: data.company || null,
        description: data.description,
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
      throw new Error(`Job description creation failed with HTTP ${response.status}.`)
    }

    throw new Error('The CareerMatch API returned an unreadable response.')
  }

  if (!response.ok) {
    const detail = getErrorMessage(result?.detail)
    throw new Error(detail || `Job description creation failed with HTTP ${response.status}.`)
  }

  return result
}

// processing 
export async function processJobDescription(jobId) {
  if (!API_BASE_URL) {
    throw new Error('Job description processing API is not configured.')
  }

  let response

  try {
    response = await fetch(
      `${API_BASE_URL}/job-descriptions/${jobId}/process`,
      { method: 'POST' }
    )
  } catch {
    throw new Error('Could not reach the CareerMatch API.')
  }

  let result

  try {
    result = await response.json()
  } catch {
    throw new Error(
      `Job description processing failed with HTTP ${response.status}.`
    )
  }

  if (!response.ok) {
    const detail = getErrorMessage(result?.detail)
    throw new Error(
      detail || `Job description processing failed with HTTP ${response.status}.`
    )
  }

  return result
}