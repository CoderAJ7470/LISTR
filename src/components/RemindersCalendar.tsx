'use client';

import { useEffect } from 'react';
import { DayPicker } from '@daypicker/react';

import '../styles/remindersCalendar.scss';

type RemindersCalendarProps = {
  selectedDate: Date | undefined;
  onSelectDate: (date: Date | undefined) => void;
  onGoBackToFrequencyChooser: () => void;
  onGoBackToLists: () => void;
};

const RemindersCalendar = ({
  selectedDate,
  onSelectDate,
  onGoBackToFrequencyChooser,
  onGoBackToLists,
}: RemindersCalendarProps) => {
  // This is here essentially to prevent a scrollbar from appearing when a. a list that causes a scrollbar to appear is present on the screen and b. the user open the reminders calendar. When both these conditions are met, the scrollbar from the overflow list is still visible in the calendar view, so we need a way to temporarily "block" that scrollbar from appearing. Thus, this useEffect, which removes any overflow styling set on the List component.
  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <main className='reminder-calendar-screen'>
      <div className='reminder-calendar-content'>
        <h3>Select a date</h3>

        <DayPicker
          mode='single'
          selected={selectedDate}
          onSelect={onSelectDate}
        />
      </div>

      <div className='reminder-calendar-actions'>
        <button type='button' onClick={onGoBackToFrequencyChooser}>
          Go back to frequency chooser
        </button>
        <button className='exit-to-lists' onClick={onGoBackToLists}>
          Exit and go back to lists
        </button>
      </div>
    </main>
  );
};

export default RemindersCalendar;
