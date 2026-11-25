import { User } from 'lucide-react'

export default function Avatar({ src, size = 40, fallback }) {
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" /> : (fallback ?? <User size={Math.round(size * 0.5)} />)}
    </span>
  )
}