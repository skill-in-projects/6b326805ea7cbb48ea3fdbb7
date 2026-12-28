// Calls the Host Desk backend. Every request goes through here so errors look the same everywhere.
export async function api(path, options = {}) {
  const response = await fetch(`${window.CONFIG.API_URL}/api/hostdesk${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))

  if (data.code === 'database_resting') {
    window.dispatchEvent(new Event('hostdesk-resting'))
  }
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.')
    error.code = data.code
    throw error
  }
  return data
}
