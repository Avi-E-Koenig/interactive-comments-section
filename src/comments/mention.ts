interface SplitContent {
  mention: string;
  rest: string;
}

/** Separates "@username" from the start of a reply, so it can be highlighted */
export function splitMention(content: string, username: string): SplitContent {
  const mention = `@${username}`;
  const rest = content.slice(mention.length);
  const isMention = content.startsWith(mention) && !/^[\w-]/.test(rest);
  return isMention ? { mention, rest } : { mention: '', rest: content };
}
