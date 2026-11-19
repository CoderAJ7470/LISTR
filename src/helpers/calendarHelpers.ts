import type { Dispatch, SetStateAction } from 'react';
import type { DateRange } from '@daypicker/react';

export const exitCalendar = (
  isExiting: boolean,
  setIsExiting: Dispatch<SetStateAction<boolean>>,
  onExit: () => void,
) => {
  if (isExiting) return;

  setIsExiting(true);
  window.setTimeout(onExit, 500);
};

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
