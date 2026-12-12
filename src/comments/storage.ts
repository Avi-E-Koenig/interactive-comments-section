import { sortByScore, type Discussion, type Post, type User } from './discussion';

const KEY = 'interactive-comments';

/** What was saved on this device, best score first, or null when there is nothing usable */
export function readSaved(): Discussion | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!isDiscussion(saved)) return null;
    return { ...saved, comments: sortByScore(saved.comments) };
  } catch {
    // Storage is switched off, or the text is not JSON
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

/*
 * One damaged comment would break the page on every visit, so every field the app uses is checked.
 */
function isDiscussion(value: unknown): value is Discussion {
  const { currentUser, comments } = fieldsOf<Discussion>(value);
  return (
    isUser(currentUser) &&
    Array.isArray(comments) &&
    comments.every((comment) => {
      const { replies } = fieldsOf<Discussion['comments'][number]>(comment);
      return isPost(comment) && Array.isArray(replies) && replies.every(isReply);
    })
  );
}

function isReply(value: unknown): boolean {
  return isPost(value) && typeof fieldsOf<{ replyingTo: string }>(value).replyingTo === 'string';
}

function isPost(value: unknown): boolean {
  const { id, content, createdAt, score, vote, user } = fieldsOf<Post>(value);
  return (
    typeof content === 'string' &&
    [id, createdAt, score].every((field) => typeof field === 'number') &&
    (vote === -1 || vote === 0 || vote === 1) &&
    isUser(user)
  );
}

function isUser(value: unknown): boolean {
  const { username, image } = fieldsOf<User>(value);
  const { png, webp } = fieldsOf<User['image']>(image);
  return [username, png, webp].every((field) => typeof field === 'string');
}

/** Lets a check look at the fields of a value that may not even be an object */
function fieldsOf<T>(value: unknown): { [Field in keyof T]?: unknown } {
  return typeof value === 'object' && value !== null ? value : {};
}
