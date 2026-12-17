import type { Dispatch, SetStateAction } from 'react';
import type { DateRange } from '@daypicker/react';

// *******************************************************
// *******************************************************
//                         TYPES                        //
// *******************************************************
// *******************************************************

export const reminderFrequencyChoices = [
  ['one-time', 'One time'],
  ['daily', 'Daily'],
  ['weekly', 'Weekly'],
  ['monthly', 'Monthly'],
  ['yearly', 'Yearly'],
];

export type ReminderFrequency =
  | 'one-time'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly';

export type CustomDateSelectionMode = 'range' | 'multiple';

export type ReminderDateSelectionByUser = Date | DateRange | Date[] | undefined;

export type ItemReminder = {
  description: string;
  selection:
    | {
        type: 'single';
        frequency: ReminderFrequency;
        date: string;
      }
    | {
        type: 'range';
        startDate: string;
        endDate: string;
      }
    | {
        type: 'multiple';
        dates: string[];
      };
};

// *******************************************************
// *******************************************************
//                        FUNCTIONS                     //
// *******************************************************
// *******************************************************

/**
 *
 * @param isExiting specifies if the user is closing the calendar view
 * @param setIsExiting the state management function for isExiting
 * @param onExit takes a function as an argument which dictates what should happen upon exisitng the calendar view
 * @returns out of the function if the user closes the calendar view
 */
export const exitCalendar = (
  isExiting: boolean,
  setIsExiting: Dispatch<SetStateAction<boolean>>,
  onExit: () => void,
) => {
  if (isExiting) return;

  setIsExiting(true);
  window.setTimeout(onExit, 500);
};

/**
 * Converts the chosen date by the user to a local date-only string for persisting to Appwrite. This also preserves the date selected by the user.
 *
 * @param date The date for the item's reminder.
 * @returns the date in YYYY-MM-DD format.
 */
export const toLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

/**
 * Accepts a date as a string and returns the formatted date as a string
 *
 * @param dateString - the date passed in as the argument
 * @returns the reminder date formatted as a string and in month/day/year format
 */
export const formatReminderDate = (dateString: string): string => {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Takes the type of reminder set by the user and returns a formatted string, which tells the user what kind of reminder has been set for the current item and what the start date (and if applicable, end date) is.
 *
 * @param itemReminder the type of calendar reminder for individual items.
 * @returns a string, with the type of reminder that was set by the user as well as the starting (and ending, if applicable) dates.
 */
export const formatReminderSelection = (
  itemReminder: ItemReminder,
): string | string[] => {
  const { selection } = itemReminder;

  if (selection.type === 'single') {
    const startDate = formatReminderDate(selection.date);

    if (selection.frequency === 'one-time') {
      return `${startDate} (One-time reminder).`;
    } else {
      return `${startDate} (Repeats ${selection.frequency}, starting on this date).`;
    }
  } else if (selection.type === 'range') {
    const startDate = formatReminderDate(selection.startDate);
    const endDate = formatReminderDate(selection.endDate);

    return `${startDate} (range starts) through ${endDate} (range ends).`;
  } else {
    return selection.dates.map(formatReminderDate);
  }
};

/**
 * Converts a saved date string like "2026-10-17" into a JavaScript Date representing October 17 in the user’s local time zone. It splits the string into year, month, and day. Since JavaScript numbers months from 0 to 11, it subtracts 1 from the month before creating and returning the Date.
 
 That local construction helps avoid the date shifting by a day when the saved value is parsed as UTC.
 * 
 * @param dateString - the date passed in as the argument
 * @returns a Date object
 */
export const fromLocalDateString = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Determines whether a calendar date is a recurring occurrence after the
 * reminder's start date. Daily reminders match every successive chosen day, weekly reminders match every seven days, monthly reminders match the same day
 * of the month, and yearly reminders match the same month and day.
 *
 * The start date itself is not counted here because DayPicker marks it
 * as the selected date. Returns false for one-time reminders or when the
 * start date or frequency is missing.
 *
 * @param date - the calendar day being checked
 * @param startDate - the reminder’s selected starting day
 * @param frequency - the chosen frequency, or null if none is set.
 * @returns a boolean. False if there is frequency or the chosen date is one-time, or there is no set starting date. Also returns false for the start date itself and any date before it.
 */
export const isRecurringReminderDate = (
  date: Date,
  startDate: Date | undefined,
  frequency: ReminderFrequency | null,
): boolean => {
  if (!startDate || !frequency || frequency === 'one-time') return false;

  const start = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  );

  const current = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceStart = Math.round(
    (current.getTime() - start.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (daysSinceStart <= 0) return false;

  switch (frequency) {
    case 'daily':
      return true;
    case 'weekly':
      return daysSinceStart % 7 === 0;
    case 'monthly':
      return current.getDate() === start.getDate();
    case 'yearly':
      return (
        current.getMonth() === start.getMonth() &&
        current.getDate() === start.getDate()
      );
    default:
      return false;
  }
};
