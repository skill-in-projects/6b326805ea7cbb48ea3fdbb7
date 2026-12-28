import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

const ACTION_NAMES = {
  opened: 'opened',
  picked_template: 'picked a template',
  edited: 'edited the text',
  sent: 'sent',
  left_without_sending: 'left without sending',
}

export default function UsagePage() {
  const usage = useApi('/usage')
  const [switching, setSwitching] = useState(false)
  const [notice, setNotice] = useState('')

  async function activate(rule) {
    setSwitching(true)
    setNotice('')
    try {
      await api(`/usage/rules/${rule.id}/activate`, { method: 'POST' })
      usage.reload()
    } catch (error) {
      setNotice(`Could not switch the rule. ${error.message}`)
    } finally {
      setSwitching(false)
    }
  }

  return (
    <section>
      <h1>Usage</h1>
      <p className="muted">For the product manager: who uses guest messages, and how often.</p>

      {usage.status === 'loading' && <p className="status">Loading usage...</p>}
      {usage.status === 'error' && (
        <p className="status error">Could not load usage. <button onClick={usage.reload}>Try again</button></p>
      )}

      {usage.status === 'ready' && (
        <>
          <fieldset className="card form">
            <legend><strong>Which actions count as a use?</strong></legend>
            {usage.data.rules.map((rule) => (
              <label key={rule.id} className="row">
                <input
                  type="radio"
                  name="usage-rule"
                  checked={rule.isActive}
                  disabled={switching}
                  onChange={() => activate(rule)}
                />
                <span>
                  <strong>{rule.name}</strong>
                  <span className="muted"> · {rule.actions.map((a) => ACTION_NAMES[a] ?? a).join(', ')}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {notice && <p className="status error">{notice}</p>}

          <div className="row">
            <div className="card grow">
              <div className="muted">People</div>
              <strong className="big">{usage.data.people}</strong>
            </div>
            <div className="card grow">
              <div className="muted">Uses</div>
              <strong className="big">{usage.data.uses}</strong>
            </div>
          </div>

          {usage.data.practiceData && (
            <p className="status muted">These numbers use practice data for {usage.data.managers.length} managers, not real use.</p>
          )}

          <h2>By manager</h2>
          <ul className="list">
            {usage.data.managers.map((m) => (
              <li key={m.id} className="card row">
                <strong className="grow min-w-0">{m.name}</strong>
                <span>{m.uses} {m.uses === 1 ? 'use' : 'uses'}</span>
                <span className="muted">
                  {m.lastUse ? `last ${new Date(m.lastUse).toLocaleString()}` : 'no uses yet'}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
