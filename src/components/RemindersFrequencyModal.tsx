import { useState } from 'react';
import RemindersCalendar from './RemindersCalendar';
import {
  reminderFrequencyChoices,
  type ReminderFrequency,
  type CustomDateSelectionMode,
} from '../helpers/calendarHelpers';
import type { DateRange } from '@daypicker/react';

import '../styles/remindersFrequencyModal.scss';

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
  const [selectedDateRange, setSelectedDateRange] = useState<
    DateRange | undefined
  >();
  const [selectedDates, setSelectedDates] = useState<Date[] | undefined>();
  const [description, setDescription] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [customDateSelectionMode, setCustomDateSelectionMode] =
    useState<CustomDateSelectionMode | null>(null);

  // Clears the custom
  const clearCustomDateSelection = () => {
    setSelectedDateRange(undefined);
    setSelectedDates(undefined);
  };

  if (showCalendar) {
    return (
      <RemindersCalendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        selectedDateRange={selectedDateRange}
        onSelectDateRange={setSelectedDateRange}
        selectedDates={selectedDates}
        onSelectNonContinuousDates={setSelectedDates}
        onGoBackToFrequencyChooser={() => setShowCalendar(false)}
        onGoBackToLists={onClose}
        customDateSelectionMode={customDateSelectionMode}
        onClearCustomDateSelection={clearCustomDateSelection}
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
        <h3 className='reminders-frequency-title'>
          Set a reminder for item "{itemName}"
        </h3>
        <div className='reminders-frequency-content'>
          <p>Choose a reminder frequency for item "{itemName}" below.</p>
          <p>
            After you choose a frequency, select a date in the calendar (will
            slide in from the right). To change your selection, simply tap/click
            another date.{' '}
            <b>
              You can select dates through Dec. 31st eight years from the
              current year.
            </b>
          </p>

          <fieldset className='reminder-frequency-options'>
            <legend>One-time reminders:</legend>

            {reminderFrequencyChoices.map(([value, label]) => (
              <label key={value}>
                <input
                  type='radio'
                  name='reminder-frequency'
                  className='reminder-frequency-radio-options'
                  value={value}
                  checked={frequency === value}
                  onChange={() => {
                    setFrequency(value as ReminderFrequency);
                    setCustomDateSelectionMode(null);
                  }}
                />
                {label}
              </label>
            ))}
          </fieldset>

          <fieldset className='reminder-frequency-options'>
            <legend>Custom dates - choose one</legend>

            <div
              className='custom-date-selection-modes-wrapper'
              role='radiogroup'
              aria-label='Choose how to select custom reminder dates'
            >
              <label>
                <input
                  type='radio'
                  name='custom-date-selection-mode'
                  className='reminder-frequency-radio-options'
                  checked={customDateSelectionMode === 'range'}
                  onChange={() => {
                    setCustomDateSelectionMode('range');
                    setFrequency(null);
                  }}
                />
                Date range - for example, Jan. 1 - Jan. 4
              </label>

              <label>
                <input
                  type='radio'
                  name='custom-date-selection-mode'
                  className='reminder-frequency-radio-options'
                  checked={customDateSelectionMode === 'multiple'}
                  onChange={() => {
                    setCustomDateSelectionMode('multiple');
                    setFrequency(null);
                  }}
                />
                Individual dates - for example, Jan. 1, Jan. 8, and Feb. 12
              </label>
            </div>
          </fieldset>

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
            disabled={frequency === null && customDateSelectionMode === null}
          >
            {customDateSelectionMode ? 'Select dates' : 'Select a date'}{' '}
            <i className='fa-solid fa-arrow-right'></i>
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
