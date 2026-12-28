import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Loads data from the backend when the page opens. Call reload() after a change to load it again.
export function useApi(path) {
  const [state, setState] = useState({ status: 'loading', data: null })

  const reload = useCallback(() => {
    api(path)
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error', data: null }))
  }, [path])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state, reload }
}
