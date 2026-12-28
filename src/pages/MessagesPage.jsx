import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function MessagesPage() {
  const managers = useApi('/managers')
  const checkIns = useApi('/today')
  const templates = useApi('/templates')
  const messages = useApi('/messages')

  const [chosenManager, setChosenManager] = useState('')
  const [chosenTemplate, setChosenTemplate] = useState('')
  const [draft, setDraft] = useState(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({ kind: '', text: '' })

  const managerId = Number(chosenManager || managers.data?.[0]?.id || 0)
  const templateKey = chosenTemplate || templates.data?.[0]?.key || ''

  // Sends one action for the open message and returns the server's answer, or null if it failed.
  async function act(path, body) {
    setBusy(true)
    setNotice({ kind: '', text: '' })
    try {
      return await api(path, { method: 'POST', body: JSON.stringify({ managerId, ...body }) })
    } catch (error) {
      setNotice({ kind: 'error', text: error.message })
      return null
    } finally {
      setBusy(false)
    }
  }

  async function openMessage(checkIn) {
    const opened = await act('/messages/open', { stayId: checkIn.stayId })
    if (!opened) return
    setDraft({ id: opened.id, guestName: opened.guestName, flatName: opened.flatName, savedBody: '' })
    setText('')
  }

  async function useTemplate() {
    const updated = await act(`/messages/${draft.id}/template`, { templateKey })
    if (!updated) return
    setText(updated.body)
    setDraft({ ...draft, savedBody: updated.body })
    setNotice({ kind: 'ok', text: 'Template added. Edit the text if you like.' })
  }

  // Saves the text when the manager leaves the box, if it changed. Returns true when nothing is left unsaved.
  async function saveEdit() {
    if (text.trim() === draft.savedBody) return true
    const updated = await act(`/messages/${draft.id}/edit`, { body: text })
    if (!updated) return false
    setDraft({ ...draft, savedBody: updated.body })
    setText(updated.body)
    return true
  }

  async function sendMessage() {
    if (!(await saveEdit())) return
    const sent = await act(`/messages/${draft.id}/send`, {})
    if (!sent) return
    setNotice({ kind: 'ok', text: `Message sent to ${sent.guestName}.` })
    setDraft(null)
    messages.reload()
  }

  async function leaveWithoutSending() {
    const left = await act(`/messages/${draft.id}/leave`, {})
    if (!left) return
    setNotice({ kind: 'ok', text: `Left the message for ${left.guestName} without sending.` })
    setDraft(null)
  }

  return (
    <section>
      <h1>Messages</h1>
      <p className="muted">Open a guest message, pick a template, edit it, then send or leave it.</p>

      {managers.status === 'ready' && (
        <label className="form">
          Acting as
          <select className="input" value={managerId} onChange={(e) => setChosenManager(e.target.value)}>
            {managers.data.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
      )}

      {checkIns.status === 'ready' && checkIns.data.length === 0 && (
        <p className="status">No guests checking in today, so there is no one to message.</p>
      )}

      {checkIns.status === 'ready' && checkIns.data.length > 0 && (
        <ul className="list">
          {checkIns.data.map((c) => (
            <li key={c.stayId} className="card row">
              <div className="grow min-w-0">
                <strong>{c.guestName}</strong>
                <div className="muted">{c.flatName}</div>
              </div>
              <button onClick={() => openMessage(c)} disabled={busy || managerId === 0}>Open message</button>
            </li>
          ))}
        </ul>
      )}

      {draft && (
        <div className="card form">
          <strong>Message to {draft.guestName} · {draft.flatName}</strong>
          <label>
            Template
            <select className="input" value={templateKey} onChange={(e) => setChosenTemplate(e.target.value)}>
              {(templates.data ?? []).map((t) => (
                <option key={t.key} value={t.key}>{t.title}</option>
              ))}
            </select>
          </label>
          <div className="row">
            <button onClick={useTemplate} disabled={busy || !templateKey}>Use this template</button>
          </div>
          <label>
            Text
            <textarea
              className="input"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={saveEdit}
            />
          </label>
          <div className="row">
            <button onClick={sendMessage} disabled={busy || !text.trim()}>
              {busy ? 'Saving...' : 'Send message'}
            </button>
            <button onClick={leaveWithoutSending} disabled={busy}>Leave without sending</button>
          </div>
        </div>
      )}

      {notice.text && <p className={`status ${notice.kind}`}>{notice.text}</p>}
      {checkIns.status === 'error' && <p className="status error">Could not load guests. Please reload the page.</p>}

      <h2>Recent messages</h2>
      {messages.status === 'loading' && <p className="status">Loading messages...</p>}
      {messages.status === 'error' && (
        <p className="status error">Could not load messages. <button onClick={messages.reload}>Try again</button></p>
      )}
      {messages.status === 'ready' && messages.data.length === 0 && <p className="status">No messages sent yet.</p>}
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
