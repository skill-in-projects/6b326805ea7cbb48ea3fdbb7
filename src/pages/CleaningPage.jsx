import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function CleaningPage() {
  const flats = useApi('/flats')
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState({ kind: '', text: '' })

  async function markCleaned(flat) {
    setBusyId(flat.id)
    setNotice({ kind: '', text: '' })
    try {
      const updated = await api(`/flats/${flat.id}/cleaned`, { method: 'POST' })
      setNotice({ kind: 'ok', text: `${updated.name} marked as cleaned.` })
      flats.reload()
    } catch (error) {
      setNotice({ kind: 'error', text: `Could not mark ${flat.name} as cleaned. ${error.message}` })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section>
      <h1>Cleaning</h1>
      <p className="muted">Mark a flat as cleaned once the team has finished.</p>

      {flats.status === 'loading' && <p className="status">Loading flats...</p>}
      {flats.status === 'error' && (
        <p className="status error">Could not load flats. <button onClick={flats.reload}>Try again</button></p>
      )}
      {notice.text && <p className={`status ${notice.kind}`}>{notice.text}</p>}

      {flats.status === 'ready' && (
        <ul className="list">
          {flats.data.map((flat) => (
            <li key={flat.id} className="card row">
              <strong className="grow min-w-0">{flat.name}</strong>
              <span className={flat.cleanedToday ? 'tag ok' : 'tag'}>
                {flat.cleanedToday ? 'Cleaned today' : 'Not cleaned today'}
              </span>
              <button
                onClick={() => markCleaned(flat)}
                disabled={flat.cleanedToday || busyId !== null}
              >
                {busyId === flat.id ? 'Saving...' : 'Mark as cleaned'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
