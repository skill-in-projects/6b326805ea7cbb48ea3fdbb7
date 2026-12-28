import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function MessagesPage() {
  const checkIns = useApi('/today')
  const templates = useApi('/templates')
  const messages = useApi('/messages')

  const [chosenStay, setChosenStay] = useState('')
  const [chosenTemplate, setChosenTemplate] = useState('')
  const [save, setSave] = useState({ status: 'idle', message: '' })

  const stayId = chosenStay || String(checkIns.data?.[0]?.stayId ?? '')
  const templateKey = chosenTemplate || templates.data?.[0]?.key || ''

  async function sendMessage(event) {
    event.preventDefault()
    setSave({ status: 'saving', message: '' })
    try {
      const sent = await api('/messages', {
        method: 'POST',
        body: JSON.stringify({ stayId: Number(stayId), templateKey }),
      })
      setSave({ status: 'saved', message: `Message saved for ${sent.guestName}.` })
      messages.reload()
    } catch (error) {
      setSave({ status: 'failed', message: error.message })
    }
  }

  return (
    <section>
      <h1>Messages</h1>
      <p className="muted">Pick a guest checking in today and a template.</p>

      {checkIns.status === 'ready' && checkIns.data.length === 0 && (
        <p className="status">No guests checking in today, so there is no one to message.</p>
      )}

      {checkIns.status === 'ready' && checkIns.data.length > 0 && (
        <form className="card form" onSubmit={sendMessage}>
          <label>
            Guest
            <select className="input" value={stayId} onChange={(e) => setChosenStay(e.target.value)}>
              {checkIns.data.map((c) => (
                <option key={c.stayId} value={c.stayId}>{c.guestName} · {c.flatName}</option>
              ))}
            </select>
          </label>
          <label>
            Template
            <select className="input" value={templateKey} onChange={(e) => setChosenTemplate(e.target.value)}>
              {(templates.data ?? []).map((t) => (
                <option key={t.key} value={t.key}>{t.title}</option>
              ))}
            </select>
          </label>
          <div className="row">
            <button type="submit" disabled={save.status === 'saving' || !stayId || !templateKey}>
              {save.status === 'saving' ? 'Saving...' : 'Save message'}
            </button>
            {save.status === 'saved' && <span className="status ok">{save.message}</span>}
            {save.status === 'failed' && <span className="status error">{save.message}</span>}
          </div>
        </form>
      )}

      {checkIns.status === 'error' && <p className="status error">Could not load guests. Please reload the page.</p>}

      <h2>Recent messages</h2>
      {messages.status === 'loading' && <p className="status">Loading messages...</p>}
      {messages.status === 'error' && (
        <p className="status error">Could not load messages. <button onClick={messages.reload}>Try again</button></p>
      )}
      {messages.status === 'ready' && messages.data.length === 0 && <p className="status">No messages yet.</p>}
      {messages.status === 'ready' && messages.data.length > 0 && (
        <ul className="list">
          {messages.data.map((m) => (
            <li key={m.id} className="card">
              <div><strong>{m.guestName}</strong> · {m.flatName}</div>
              <p className="muted">{m.body}</p>
              <small className="muted">{new Date(m.sentAt).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
