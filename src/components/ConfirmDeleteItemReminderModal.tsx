import '../styles/deleteItemReminderModal.scss';

interface ConfirmDeleteReminderModalProps {
  itemName: string;
  onConfirmDelete: () => Promise<void>;
  onCancel: () => void;
}

const ConfirmDeleteItemReminderModal = ({
  itemName,
  onConfirmDelete,
  onCancel,
}: ConfirmDeleteReminderModalProps) => {
  return (
    <section className='delete-item-reminder-modal-mask' onClick={onCancel}>
      <section
        className='delete-item-reminder-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='delete-item-reminder-title'
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id='delete-item-reminder-title'>Delete reminder?</h3>

        <p>Are you sure you want to delete the reminder for “{itemName}”?</p>

        <div className='delete-item-reminder-modal-buttons'>
          <button
            className='cancel-delete-reminder-button'
            type='button'
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className='confirm-delete-reminder-button'
            type='button'
            onClick={onConfirmDelete}
          >
            Yes
          </button>
        </div>
      </section>
    </section>
  );
};

export default ConfirmDeleteItemReminderModal;
