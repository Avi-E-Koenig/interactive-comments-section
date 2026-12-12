import { useEffect, useRef, useState } from 'react';

/** Screen readers drop a message that arrives together with a focus move */
const DELAY = 200;
const VISIBLE_FOR = 1000;

/** Short messages for an aria-live region */
export function useAnnouncement() {
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function announce(text: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAnnouncement(text);
      timer.current = setTimeout(() => setAnnouncement(''), VISIBLE_FOR);
    }, DELAY);
  }

  return { announcement, announce };
}
