import { sortByScore, type Discussion } from './discussion';

const KEY = 'interactive-comments';

/** What was saved on this device, best score first, or null when there is nothing usable */
export function readSaved(): Discussion | null {
  try {
    const saved: Discussion | null = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!saved?.currentUser) return null;
    return { ...saved, comments: sortByScore(saved.comments) };
  } catch {
    // Storage is switched off, or the data is damaged
    return null;
  }
}

export function save(discussion: Discussion): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(discussion));
  } catch {
    // Storage can be full or switched off. The app still works, it just won't remember
  }
}
