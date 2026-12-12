import { splitMention } from './mention';

describe('splitMention', () => {
  it.each([
    { content: '@maxblagun Thanks!', mention: '@maxblagun', rest: ' Thanks!' },
    { content: '@maxblagun, thanks!', mention: '@maxblagun', rest: ', thanks!' },
    { content: '@maxblagun', mention: '@maxblagun', rest: '' },
  ])('separates the name at the start of "$content"', ({ content, mention, rest }) => {
    expect(splitMention(content, 'maxblagun')).toEqual({ mention, rest });
  });

  it.each([
    { why: 'the name was removed', content: 'Thanks!' },
    { why: 'the name is not at the start', content: 'Thanks @maxblagun' },
    { why: 'it is the start of a longer name', content: '@maxblagun2 Thanks!' },
  ])('finds no mention when $why', ({ content }) => {
    expect(splitMention(content, 'maxblagun')).toEqual({ mention: '', rest: content });
  });
});
