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

export async function uploadResume(file) {
  if (!API_BASE_URL) {
    throw new Error('Resume upload is not configured. Set VITE_API_BASE_URL and restart Vite.')
  }

  const formData = new FormData()
  formData.append('file', file, file.name)

  let response
  try {
    response = await fetch(`${API_BASE_URL}/resumes/upload`, {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new Error('Could not reach the CareerMatch API. Check the backend server and API URL.')
  }

  let result
  try {
    result = await response.json()
  } catch {
    if (!response.ok) {
      throw new Error(`Resume upload failed with HTTP ${response.status}.`)
    }
    throw new Error('The CareerMatch API returned an unreadable response.')
  }

  if (!response.ok) {
    const detail = getErrorMessage(result?.detail)
    throw new Error(detail || `Resume upload failed with HTTP ${response.status}.`)
  }

  return result
}
// process resume

export async function processResume(resumeId) {
  if (!API_BASE_URL) {
    throw new Error('Resume processing API is not configured.')
  }

  let response

  try {
    response = await fetch(
      `${API_BASE_URL}/resumes/${resumeId}/process`,
      { method: 'POST' }
    )
  } catch {
    throw new Error('Could not reach the CareerMatch API.')
  }

  let result

  try {
    result = await response.json()
  } catch {
    throw new Error(`Resume processing failed with HTTP ${response.status}.`)
  }

  if (!response.ok) {
    const detail = getErrorMessage(result?.detail)
    throw new Error(detail || `Resume processing failed with HTTP ${response.status}.`)
  }

  return result
}