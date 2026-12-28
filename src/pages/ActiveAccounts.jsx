import { useState } from 'react'
import { useApi } from '../useApi.js'

const WINDOWS = [7, 14, 28]

// Active accounts for the chosen window. The rule text comes from the backend and changes with the window.
export default function ActiveAccounts() {
  const [days, setDays] = useState(7)
  const active = useApi(`/usage/active?days=${days}`)

  return (
    <section>
      <h2>Active accounts</h2>
      <fieldset className="card form">
        <legend><strong>Window</strong></legend>
        <div className="row">
          {WINDOWS.map((option) => (
            <label key={option} className="row">
              <input type="radio" name="active-window" checked={days === option} onChange={() => setDays(option)} />
              <span>{option} days</span>
            </label>
          ))}
        </div>
      </fieldset>

      {active.status === 'loading' && <p className="status">Loading active accounts...</p>}
      {active.status === 'error' && (
        <p className="status error">Could not load active accounts. <button onClick={active.reload}>Try again</button></p>
      )}

      {active.status === 'ready' && (
        <>
          <div className="card">
            <div className="muted">Accounts active in the last {days} days</div>
            <strong className="big">
              {active.data.activeAccounts} of {active.data.totalAccounts}
              {active.data.totalAccounts > 0 && ` (${Math.round((active.data.activeAccounts / active.data.totalAccounts) * 100)}%)`}
            </strong>
            <p className="muted">{active.data.rule}</p>
          </div>

          <div className="row">
            <div className="grow min-w-0">
              <h3>By account size</h3>
              <table>
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Accounts</th>
                    <th>Active</th>
                  </tr>
                </thead>
                <tbody>
                  {active.data.bySize.map((band) => (
                    <tr key={band.size}>
                      <td>{band.size}</td>
                      <td>{band.accounts}</td>
                      <td>{band.active}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grow min-w-0">
              <h3>Active before, not now</h3>
              <p className="muted">Active in the {days} days before these, not in the last {days}.</p>
              {active.data.lapsed.length === 0 && <p className="status">No account stopped in this window.</p>}
              <ul className="list">
                {active.data.lapsed.map((account) => (
                  <li key={account.id} className="card">
                    <strong>{account.name}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
