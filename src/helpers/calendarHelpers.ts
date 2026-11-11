import type { Dispatch, SetStateAction } from 'react';

export const exitCalendar = (
  isExiting: boolean,
  setIsExiting: Dispatch<SetStateAction<boolean>>,
  onExit: () => void,
) => {
  if (isExiting) return;

  setIsExiting(true);
  window.setTimeout(onExit, 500);
};
