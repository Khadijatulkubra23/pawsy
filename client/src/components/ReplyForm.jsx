import { useState } from 'react'
import { Send } from 'lucide-react'
import api, { getError } from '../api/axios'

export default function ReplyForm({ url, onSent, placeholder = 'Write a reply...' }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim()) return setError('Please write a message first')

    setSending(true)
    setError('')
    try {
      const { data } = await api.post(url, { text: text.trim() })
      onSent(data.thread)
      setText('')
    } catch (err) {
      setError(getError(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="chat-form" onSubmit={send}>
      <textarea
        className="input"
        rows="2"
        maxLength="1000"
        placeholder={placeholder}
        value={text}
        onChange={(e) => { setText(e.target.value); setError('') }}
      />
      <button className="btn btn-primary btn-sm" type="submit" disabled={sending}>
        <Send size={15} /> {sending ? 'Sending...' : 'Send'}
      </button>
      {error && <span className="error-text">{error}</span>}
    </form>
  )
}