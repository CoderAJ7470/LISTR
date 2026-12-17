import { useState, useEffect, useRef } from 'react';
import RemindersCalendar from './RemindersCalendar';
import {
  reminderFrequencyChoices,
  type ReminderFrequency,
  type CustomDateSelectionMode,
  type ItemReminder,
  toLocalDateString,
  fromLocalDateString,
} from '../helpers/calendarHelpers';
import CurrentListItemReminders from './CurrentListItemReminders';
import type { DateRange } from '@daypicker/react';

import '../styles/remindersFrequencyModal.scss';

type RemindersFrequencyModalProps = {
  itemName: string;
  itemReminder?: ItemReminder;
  onClose: () => void;
  onSaveReminder: (reminder: ItemReminder) => Promise<boolean>;
  onDeleteReminder: () => Promise<boolean>;
};

const RemindersFrequencyModal = ({
  itemName,
  itemReminder,
  onClose,
  onSaveReminder,
  onDeleteReminder,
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
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingReminder, setIsEditingReminder] = useState(false);
  const [showCurrentReminder, setShowCurrentReminder] = useState(
    Boolean(itemReminder),
  );

  const canSaveReminder =
    (frequency !== null && selectedDate !== undefined) ||
    (customDateSelectionMode === 'range' &&
      selectedDateRange?.from !== undefined &&
      selectedDateRange.to !== undefined) ||
    (customDateSelectionMode === 'multiple' && Boolean(selectedDates?.length));

  const descriptionTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = descriptionTextareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [description]);

  // Clears the dates selected by the user, in any mode
  const clearCustomDateSelection = () => {
    setSelectedDateRange(undefined);
    setSelectedDates(undefined);
    setSelectedDate(undefined);
  };

  /**
   * Loads the current reminder data - the reminder's note if the user has previously saved it, as well as the selected date/s in the RemindersFrequencyModal.
   *
   * @returns out of the function if no calendar reminder has been set for the current item
   */
  const handleEditReminder = () => {
    if (!itemReminder) return;

    setDescription(itemReminder.description);
    setSelectedDate(undefined);
    setSelectedDateRange(undefined);
    setSelectedDates(undefined);
    setIsEditingReminder(true);

    if (itemReminder.selection.type === 'single') {
      setFrequency(itemReminder.selection.frequency);
      setSelectedDate(fromLocalDateString(itemReminder.selection.date));
      setCustomDateSelectionMode(null);
    } else if (itemReminder.selection.type === 'range') {
      setFrequency(null);
      setCustomDateSelectionMode('range');
      setSelectedDateRange({
        from: fromLocalDateString(itemReminder.selection.startDate),
        to: fromLocalDateString(itemReminder.selection.endDate),
      });
    } else {
      setFrequency(null);
      setCustomDateSelectionMode('multiple');
      setSelectedDates(itemReminder.selection.dates.map(fromLocalDateString));
    }

    setShowCurrentReminder(false);
  };

  /**
   * Collects the date/s selected by the user, then saves the date/s to Appwrite and the local state.
   *
   * @returns out of the function if no reminder date was chosen or the saving process is still running.
   */
  const handleSaveReminder = async () => {
    let reminder: ItemReminder | null = null;

    if (frequency && selectedDate) {
      reminder = {
        description,
        selection: {
          type: 'single',
          frequency,
          date: toLocalDateString(selectedDate),
        },
      };
    } else if (
      customDateSelectionMode === 'range' &&
      selectedDateRange?.from &&
      selectedDateRange.to
    ) {
      reminder = {
        description,
        selection: {
          type: 'range',
          startDate: toLocalDateString(selectedDateRange.from),
          endDate: toLocalDateString(selectedDateRange.to),
        },
      };
    } else if (
      customDateSelectionMode === 'multiple' &&
      selectedDates?.length
    ) {
      reminder = {
        description,
        selection: {
          type: 'multiple',
          dates: selectedDates.map(toLocalDateString),
        },
      };
    }

    if (!reminder || isSaving) return;

    setIsSaving(true);

    try {
      const saved = await onSaveReminder(reminder);
      if (saved) onClose();
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Deletes reminder and closes this modal.
   */
  const handleDeleteReminder = async () => {
    const deleted = await onDeleteReminder();
    if (deleted) onClose();
  };

  if (showCurrentReminder && itemReminder) {
    return (
      <div className='reminders-frequency-modal-mask' onClick={onClose}>
        <section
          className='reminders-frequency-modal'
          role='dialog'
          aria-modal='true'
          onClick={(event) => event.stopPropagation()}
        >
          <CurrentListItemReminders
            itemName={itemName}
            itemReminder={itemReminder}
            onEditReminder={handleEditReminder}
            onDeleteReminder={handleDeleteReminder}
          />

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
  }

  if (showCalendar) {
    return (
      <RemindersCalendar
        itemName={itemName}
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
        reminderFrequency={frequency}
        handleSaveReminder={handleSaveReminder}
        canSaveReminder={canSaveReminder}
        isSaving={isSaving}
        onGoBackToCurrentReminder={
          isEditingReminder
            ? () => {
                setShowCalendar(false);
                setShowCurrentReminder(true);
              }
            : undefined
        }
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
          {isEditingReminder
            ? 'Edit Reminder'
            : `Set a reminder for item "${itemName}"`}
        </h3>
        <div className='reminders-frequency-content'>
          <p>
            {isEditingReminder
              ? `Edit the current reminder for item "${itemName}".`
              : `Choose a reminder frequency for item "${itemName}" below.`}
          </p>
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
            ref={descriptionTextareaRef}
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
