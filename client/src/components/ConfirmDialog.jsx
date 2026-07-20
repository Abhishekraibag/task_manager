import Modal from './Modal';
import { FiAlertTriangle } from 'react-icons/fi';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = true }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="flex items-start gap-3">
      <div className="rounded-full bg-red-50 dark:bg-red-900/30 p-2 shrink-0">
        <FiAlertTriangle className="h-5 w-5 text-red-500" />
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <button onClick={onClose} className="btn-secondary">
        Cancel
      </button>
      <button
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className={danger ? 'btn-danger' : 'btn-primary'}
      >
        {confirmText}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
