import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, X } from 'lucide-react'

const ToastContext = createContext({ success: () => {}, error: () => {} })

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const push = useCallback(
    (type, message) => {
      const id = ++nextId.current
      setToasts((list) => [...list.slice(-2), { id, type, message }])
      setTimeout(() => dismiss(id), type === 'error' ? 5000 : 3200)
    },
    [dismiss]
  )

  const value = useMemo(
    () => ({ success: (message) => push('success', message), error: (message) => push('error', message) }),
    [push]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`} role="status">
              <span className="toast-icon">{t.type === 'success' ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}</span>
              <p>{t.message}</p>
              <button className="toast-close" onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={14} /></button>
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)