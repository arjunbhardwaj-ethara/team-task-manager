import Modal from './Modal.jsx';

const ConfirmModal = ({ open, title, message, onCancel, onConfirm, loading }) => (
  <Modal open={open} title={title} onClose={onCancel}>
    <p className="text-sm text-slate-600">{message}</p>
    <div className="mt-6 flex justify-end gap-3">
      <button className="btn-secondary" onClick={onCancel}>Cancel</button>
      <button className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60" onClick={onConfirm} disabled={loading}>
        Confirm
      </button>
    </div>
  </Modal>
);

export default ConfirmModal;
