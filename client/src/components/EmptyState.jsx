export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="empty">
      <span className="icon-badge"><Icon size={34} /></span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children}
    </div>
  )
}