export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '')

async function request(path, options) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error(`Can't reach the backend at ${API_URL}. Check that it is running.`, { cause: error })
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail = typeof body?.detail === 'string' ? body.detail : response.statusText
    throw new Error(`Request failed (${response.status}): ${detail}`)
  }
  return response.json()
}

export const getZones = () => request('/api/zones')

/** Fire-and-forget: a sleeping Hugging Face Space starts booting on the first request. */
export const wakeBackend = () => {
  request('/api/health').catch(() => {})
}

export function predict(file, signal) {
  const body = new FormData()
  body.append('file', file)
  return request('/api/predict', { method: 'POST', body, signal })
}
