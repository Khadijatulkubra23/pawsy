const when = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function Conversation({ thread, viewer }) {
  const items = [{ from: 'user', text: thread.message, createdAt: thread.createdAt }, ...thread.replies]

  const label = (m) => {
    if (m.from === viewer) return 'You'
    return m.from === 'admin' ? 'Pawsy Support' : thread.name
  }

  return (
    <div className="chat">
      {items.map((m, i) => (
        <div key={i} className={`bubble ${m.from === viewer ? 'me' : 'them'}`}>
          {m.text}
          <small>{label(m)} · {when(m.createdAt)}</small>
        </div>
      ))}
    </div>
  )
}