import { Link } from 'react-router-dom'
import { useApi } from '../useApi.js'

export default function TodayPage() {
  const { status, data, reload } = useApi('/today')
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section>
      <h1>Today</h1>
      <p className="muted">{today}</p>

      {status === 'loading' && <p className="status">Loading check-ins...</p>}
      {status === 'error' && (
        <p className="status error">
          Could not load the check-ins for today. <button onClick={reload}>Try again</button>
        </p>
      )}
      {status === 'ready' && data.length === 0 && <p className="status">No check-ins today.</p>}

      {status === 'ready' && data.length > 0 && (
        <ul className="list">
          {data.map((checkIn) => (
            <li key={checkIn.stayId} className="card row">
              <div className="grow min-w-0">
                <strong>{checkIn.guestName}</strong>
                <div className="muted">{checkIn.flatName} · check-out {checkIn.checkOut}</div>
              </div>
              <span className={checkIn.flatCleanedToday ? 'tag ok' : 'tag'}>
                {checkIn.flatCleanedToday ? 'Cleaned' : 'Not cleaned yet'}
              </span>
              <Link className="button-link" to="/messages">Message guest</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
