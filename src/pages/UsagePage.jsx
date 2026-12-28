import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'
import ActiveAccounts from './ActiveAccounts.jsx'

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
  const [countBy, setCountBy] = useState('manager')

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

          <fieldset className="card form">
            <legend><strong>Count adoption by</strong></legend>
            <label className="row">
              <input type="radio" name="count-by" checked={countBy === 'manager'} onChange={() => setCountBy('manager')} />
              <span>A person (any manager who uses it)</span>
            </label>
            <label className="row">
              <input type="radio" name="count-by" checked={countBy === 'account'} onChange={() => setCountBy('account')} />
              <span>An account (at least {usage.data.minMessagesPerAccount} different messages in it)</span>
            </label>
          </fieldset>

          <div className="row">
            <div className="card grow">
              <div className="muted">{countBy === 'account' ? 'Accounts' : 'People'}</div>
              <strong className="big">
                {countBy === 'account' ? usage.data.countedAccounts : usage.data.people}
              </strong>
            </div>
            <div className="card grow">
              <div className="muted">Uses</div>
              <strong className="big">{usage.data.uses}</strong>
            </div>
          </div>

          {usage.data.practiceData && (
            <p className="status muted">These numbers use practice data, not real use.</p>
          )}

          <div className="row">
            <div className="grow min-w-0">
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
            </div>
            <div className="grow min-w-0">
              <h2>By account</h2>
              <ul className="list">
                {usage.data.accounts.map((a) => (
                  <li key={a.id} className="card">
                    <div className="row">
                      <strong className="grow min-w-0">{a.name}</strong>
                      <span className={a.counts ? '' : 'muted'}>{a.counts ? 'counts' : 'does not count'}</span>
                    </div>
                    <div className="muted">
                      {a.messages} {a.messages === 1 ? 'message' : 'messages'} · {a.activePeople} of {a.totalPeople} people
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h2>Edited or not</h2>
          <div className="card">
            <p>
              Edited the text: {usage.data.editedMessages.sent} of {usage.data.editedMessages.messages} sent
              {usage.data.editedMessages.messages > 0 && ` (${Math.round((usage.data.editedMessages.sent / usage.data.editedMessages.messages) * 100)}%)`}
            </p>
            <p>
              Kept the template text: {usage.data.uneditedMessages.sent} of {usage.data.uneditedMessages.messages} sent
              {usage.data.uneditedMessages.messages > 0 && ` (${Math.round((usage.data.uneditedMessages.sent / usage.data.uneditedMessages.messages) * 100)}%)`}
            </p>
          </div>

          <ActiveAccounts />
        </>
      )}
    </section>
  )
}
