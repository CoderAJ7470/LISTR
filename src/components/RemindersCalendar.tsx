'use client';

import { useEffect, useState } from 'react';
import { DayPicker } from '@daypicker/react';
import { exitCalendar } from '../helpers/calendarHelpers';
import { type CustomDateSelectionMode } from '../helpers/calendarHelpers';
import type { DateRange } from '@daypicker/react';
import {
  type ReminderFrequency,
  isRecurringReminderDate,
} from '../helpers/calendarHelpers';

import '../styles/remindersCalendar.scss';

type RemindersCalendarProps = {
  itemName: string;
  selectedDate: Date | undefined;
  selectedDateRange: DateRange | undefined;
  onSelectDateRange: (range: DateRange | undefined) => void;
  selectedDates: Date[] | undefined;
  onSelectNonContinuousDates: (dates: Date[] | undefined) => void;
  onSelectDate: (date: Date | undefined) => void;
  onGoBackToFrequencyChooser: () => void;
  onGoBackToLists: () => void;
  customDateSelectionMode: CustomDateSelectionMode | null;
  onClearCustomDateSelection: () => void;
  reminderFrequency: ReminderFrequency | null;
  handleSaveReminder: () => Promise<void>;
  canSaveReminder: boolean;
  isSaving: boolean;
  onGoBackToCurrentReminder?: () => void;
};

const RemindersCalendar = ({
  itemName,
  selectedDate,
  selectedDateRange,
  onSelectDateRange,
  selectedDates,
  onSelectNonContinuousDates,
  onSelectDate,
  onGoBackToFrequencyChooser,
  onGoBackToLists,
  customDateSelectionMode,
  onClearCustomDateSelection,
  reminderFrequency,
  handleSaveReminder,
  canSaveReminder,
  isSaving,
  onGoBackToCurrentReminder,
}: RemindersCalendarProps) => {
  let hasMadeCustomSelection = false;
  const [isExiting, setIsExiting] = useState(false);

  /**
   * Constants for limiting selectable dates to Dec. 31st 8 years out from the current year.
   */
  // users can select a maximum of eight years out from the current year
  const MAX_YEARS_AHEAD = 8;

  // Because December is the 11th index (Date constructor is zero-based)
  const DECEMBER_MONTH_INDEX = 11;

  // First and last day of December
  const FIRST_DAY_OF_MONTH = 1;
  const LAST_DAY_OF_DECEMBER = 31;

  /** End of constants for limiting selection of dates 8 years out to Dec. 31st 8 years out from current year
   */

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    FIRST_DAY_OF_MONTH,
  );

  const lastSelectableDate = new Date(
    today.getFullYear() + MAX_YEARS_AHEAD,
    DECEMBER_MONTH_INDEX,
    LAST_DAY_OF_DECEMBER,
  );

  const lastSelectableMonth = new Date(
    today.getFullYear() + MAX_YEARS_AHEAD,
    DECEMBER_MONTH_INDEX,
    FIRST_DAY_OF_MONTH,
  );

  // This is here essentially to prevent a scrollbar from appearing when a. a list that causes a scrollbar to appear is present on the screen and b. the user open the reminders calendar. When both these conditions are met, the scrollbar from the overflow list is still visible in the calendar view, so we need a way to temporarily "block" that scrollbar from appearing. Thus, this useEffect, which removes any overflow styling set on the List component.
  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, []);

  const datePickerLimits = {
    disabled: [{ before: today }, { after: lastSelectableDate }],
    startMonth: currentMonth,
    endMonth: lastSelectableMonth,
  };

  /**
   * Provides the user with a DayPicker, set to the mode based on what the user has selected, either a range of continuous dates (range), or multiple, non-continuous dates, or a single date as the default mode
   * @returns
   */
  const renderDayPicker = () => {
    switch (customDateSelectionMode) {
      case 'range':
        return (
          <DayPicker
            {...datePickerLimits}
            mode='range'
            selected={selectedDateRange}
            onSelect={onSelectDateRange}
          />
        );

      case 'multiple':
        return (
          <DayPicker
            {...datePickerLimits}
            mode='multiple'
            selected={selectedDates}
            onSelect={onSelectNonContinuousDates}
          />
        );

      default:
        return (
          <DayPicker
            {...datePickerLimits}
            mode='single'
            selected={selectedDate}
            onSelect={onSelectDate}
            modifiers={{
              recurrence: (date) =>
                isRecurringReminderDate(date, selectedDate, reminderFrequency),
            }}
            modifiersClassNames={{ recurrence: 'rdp-selected' }}
          />
        );
    }
  };

  // Determines whether the user has selected a custom date range, and if so, whether it is a continuous range of dates, or multiple non-continuous dates.
  if (customDateSelectionMode === 'range') {
    hasMadeCustomSelection = Boolean(selectedDateRange?.from);
  } else if (customDateSelectionMode === 'multiple') {
    hasMadeCustomSelection = Boolean(selectedDates?.length);
  } else {
    hasMadeCustomSelection = Boolean(selectedDate);
  }

  return (
    <section
      className={`reminder-calendar-screen ${isExiting ? ' is-exiting' : ''}`}
    >
      <div className='reminder-calendar-content'>
        <h3>Select a reminder date for item "{itemName}"</h3>

        {renderDayPicker()}
      </div>

      <div className='reminder-calendar-actions'>
        <button
          type='button'
          className='frequency-selection-save-reminder-button'
          onClick={handleSaveReminder}
          disabled={!canSaveReminder || isSaving}
        >
          {isSaving ? 'Saving reminder...' : 'Save reminder'}
        </button>

        <button
          type='button'
          className='clear-custom-date-selection-button'
          onClick={onClearCustomDateSelection}
          disabled={!hasMadeCustomSelection}
        >
          Clear selected dates
        </button>

        {onGoBackToCurrentReminder && (
          <button
            type='button'
            className='back-to-current-reminders-button'
            onClick={() =>
              exitCalendar(isExiting, setIsExiting, onGoBackToCurrentReminder)
            }
            disabled={isExiting}
          >
            <i className='fa-solid fa-arrow-left'></i> Go back to current
            reminder view
          </button>
        )}

        <button
          type='button'
          className='back-to-frequency-chooser-button'
          onClick={() =>
            exitCalendar(isExiting, setIsExiting, onGoBackToFrequencyChooser)
          }
          disabled={isExiting}
        >
          <i className='fa-solid fa-arrow-left'></i> Go back to frequency
          chooser
        </button>

        <button
          type='button'
          className='exit-to-lists-button'
          onClick={() => exitCalendar(isExiting, setIsExiting, onGoBackToLists)}
          disabled={isExiting}
        >
          <i className='fa-solid fa-arrow-left'></i> Exit and go back to lists
        </button>
      </div>
    </section>
  );
};

export default RemindersCalendar;
