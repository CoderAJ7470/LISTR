import { useState } from 'react';
import {
  type ItemReminder,
  formatReminderSelection,
} from '../helpers/calendarHelpers';
import ConfirmDeleteItemReminderModal from './ConfirmDeleteItemReminderModal';

import '../styles/currentListItemReminders.scss';

type CurrentListItemRemindersProps = {
  itemName: string;
  itemReminder: ItemReminder;
  onEditReminder: () => void;
  onDeleteReminder: () => Promise<void>;
};

const CurrentListItemReminders = ({
  itemName,
  itemReminder,
  onEditReminder,
  onDeleteReminder,
}: CurrentListItemRemindersProps) => {
  const formattedSelection = formatReminderSelection(itemReminder);
  let displayedDates: string[] = [];

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  if (Array.isArray(formattedSelection)) {
    displayedDates = formattedSelection;
  } else {
    displayedDates = [formattedSelection];
  }

  return (
    <>
      <section className='current-list-item-dates'>
        <h3 className='list-item-dates-title'>
          Current reminder dates for list item "{itemName}"
        </h3>

        <ul>
          {displayedDates.map((date) => (
            <li key={date}>{date}</li>
          ))}
        </ul>
      </section>

      <section className='current-list-item-notes'>
        <h3 className='list-item-notes-title'>Notes for this reminder:</h3>

        {itemReminder.description ? (
          <p>{itemReminder.description}</p>
        ) : (
          <p>
            You do not have any notes for this item. You can add one with the
            "Edit this reminder button" below.
          </p>
        )}
      </section>

      <button
        className='delete-current-reminder-button'
        type='button'
        onClick={() => setShowDeleteConfirmation(true)}
      >
        Delete this reminder
      </button>

      <button
        className='edit-current-reminder-button'
        type='button'
        onClick={onEditReminder}
      >
        Edit this reminder
      </button>

      {showDeleteConfirmation && (
        <ConfirmDeleteItemReminderModal
          itemName={itemName}
          onConfirmDelete={onDeleteReminder}
          onCancel={() => setShowDeleteConfirmation(false)}
        />
      )}
    </>
  );
};

export default CurrentListItemReminders;
