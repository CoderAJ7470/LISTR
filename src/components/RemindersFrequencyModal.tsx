import { useState } from 'react';
import RemindersCalendar from './RemindersCalendar';

import '../styles/remindersFrequencyModal.scss';

type ReminderFrequency =
  | 'one-time'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'custom';

type RemindersFrequencyModalProps = {
  itemName: string;
  onClose: () => void;
};

const RemindersFrequencyModal = ({
  itemName,
  onClose,
}: RemindersFrequencyModalProps) => {
  const [frequency, setFrequency] = useState<ReminderFrequency | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [description, setDescription] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  if (showCalendar) {
    return (
      <RemindersCalendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onGoBackToFrequencyChooser={() => setShowCalendar(false)}
        onGoBackToLists={onClose}
      />
    );
  }

  return (
    <div className='reminders-frequency-modal-mask' onClick={onClose}>
      <section
        className='reminders-frequency-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='reminders-frequency-title'
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id='reminders-frequency-title'>
          Set a reminder for item "{itemName}"
        </h3>
        <div className='reminders-frequency-content'>
          <p>
            Choose a reminder frequency for item "{itemName}" below. After
            choosing the frequency, you can select the start date from the
            calendar on the next page.
          </p>

          <label htmlFor='reminder-frequency'>Reminder frequency:</label>
          <select
            id='reminder-frequency'
            className='reminders-frequency-dropdown'
            value={frequency ?? ''}
            onChange={(event) =>
              setFrequency(event.target.value as ReminderFrequency)
            }
          >
            <option value='' disabled>
              Choose a frequency
            </option>
            <option value='one-time'>One time</option>
            <option value='daily'>Daily</option>
            <option value='weekly'>Weekly</option>
            <option value='monthly'>Monthly</option>
            <option value='yearly'>Yearly</option>
            <option value='custom'>Custom dates</option>
          </select>

          <label htmlFor='reminder-description'>
            Add a description for this reminder (optional):
          </label>
          <textarea
            id='reminder-description'
            className='reminder-description-textarea'
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="For example, 'Renew driver's license'"
          />

          <button
            type='button'
            className='frequency-selection-select-date-button'
            onClick={() => setShowCalendar(true)}
            disabled={frequency === null}
          >
            Select a date <i className='fa-solid fa-arrow-right'></i>
          </button>
        </div>
        <button
          type='button'
          className='frequency-selection-cancel-button'
          onClick={onClose}
        >
          Cancel and exit
        </button>
      </section>
    </div>
  );
};

export default RemindersFrequencyModal;
