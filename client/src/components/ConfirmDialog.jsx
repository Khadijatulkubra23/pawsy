import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Keep it', busy, error, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      {error && <div className="alert" style={{ marginTop: '1rem' }}>{error}</div>}
      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>{cancelLabel}</button>
        <button className="btn btn-primary btn-sm" onClick={onConfirm} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}