import { useState } from 'react'
import api, { getError } from '../api/axios'
import ConfirmDialog from './ConfirmDialog'

export default function AdminDeleteDialog({ title, message, url, onDeleted, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setBusy(true)
    setError('')
    try {
      await api.delete(url)
      onDeleted()
    } catch (err) {
      setError(getError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ConfirmDialog title={title} message={message} confirmLabel="Delete" busy={busy} error={error} onConfirm={run} onClose={onClose} />
  )
}