# Frontend Mentor - Interactive comments section solution

This is a solution to the [Interactive comments section challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/interactive-comments-section-iG1RugEG9). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Component breakdown](#component-breakdown)
  - [How it is tested](#how-it-is-tested)
  - [Where I changed the design](#where-i-changed-the-design)
  - [Decisions the brief left open](#decisions-the-brief-left-open)
  - [What tripped me up](#what-tripped-me-up)
  - [What I learned](#what-i-learned)
  - [Checks](#checks)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A comments section where you can add, answer, edit, delete and vote on comments, and find everything as you left it on your next visit. It is the second project of Frontend Mentor's front-end testing path, so the focus is on integration tests.

### The challenge

Users should be able to:

- View the optimal layout for the app depending on their device's screen size
- See hover states for all interactive elements on the page
- Create, Read, Update, and Delete comments and replies
- Upvote and downvote comments
- **Bonus**: Keep the state in the browser with `localStorage`
- **Bonus**: See how long ago something was posted, worked out from real timestamps

### Screenshot

![The comments section at 1440px: two comments, two replies indented beside a vertical line, and an open form that answers the first comment, with "@amyrobson" already filled in](./screenshots/desktop.jpg)

<img src="./screenshots/mobile.jpg" alt="The delete dialog on a 375px phone, with a grey 'No, cancel' button and a red 'Yes, delete' button" width="375">

### Links

- Solution URL: [My solution on Frontend Mentor](https://www.frontendmentor.io/solutions/interactive-comments-in-react-with-33-integration-tests-vitest-lgJVZ0rL3F)
- Repository URL: [github.com/Avi-E-Koenig/interactive-comments-section](https://github.com/Avi-E-Koenig/interactive-comments-section)
- Live Site URL: [avi-e-koenig.github.io/interactive-comments-section](https://avi-e-koenig.github.io/interactive-comments-section/)

## My process

### Built with

- React 19 and TypeScript (strict), built with Vite
- Vitest, Testing Library, user-event and jsdom
- Plain CSS: one stylesheet per component, BEM class names, design tokens as custom properties
- The native `<dialog>` element
- oxlint, Stylelint and Prettier
- Rubik, self-hosted
- GitHub Actions to build and deploy to GitHub Pages

### Running it locally

```bash
npm ci
npm run dev      # Vite dev server
npm test         # Vitest
npm run build    # tsc -b, then vite build into dist/
```

### Component breakdown

```text
App                    the discussion (useReducer), loading, saving
├─ CommentThread       a comment with its replies
│  └─ CommentCard      one comment or reply, and whether its form is open
│     ├─ VoteControl
│     ├─ ActionButton  Reply, Edit, Delete
│     └─ CommentForm   reply or edit
├─ CommentForm         new comment
└─ DeleteDialog
```

The logic is outside the components, in [`src/comments`](./src/comments):

- [`reducer.ts`](./src/comments/reducer.ts): every change to the discussion, as a pure function
- [`discussion.ts`](./src/comments/discussion.ts): the types, the score and the order
- [`fetchDiscussion.ts`](./src/comments/fetchDiscussion.ts) and [`storage.ts`](./src/comments/storage.ts): where the discussion comes from
- [`dates.ts`](./src/comments/dates.ts) and [`mention.ts`](./src/comments/mention.ts): "2 weeks ago" and "@username"

**Where the comments come from.** On the first visit there is nothing saved, so `App` fetches `data.json`. Every change after that is saved to `localStorage`, and the next visit starts from there without a request. If the saved data is damaged, it is ignored and `data.json` is fetched again.

### How it is tested

There are 134 tests. For each feature I wrote the tests before the code and watched them fail first.

| Kind                  | Count | What they cover                                                                          |
| --------------------- | ----- | ---------------------------------------------------------------------------------------- |
| Integration tests     | 34    | `App` with all its real parts: read, vote, add, reply, edit, delete, and reload the page |
| Unit tests, logic     | 84    | The functions in `src/comments` and the hook for screen reader messages                  |
| Unit tests, component | 16    | `CommentForm`, `VoteControl` and `DeleteDialog`, the three that handle input themselves  |

**The integration tests replace only `fetch`.** The reducer, the storage, the dates and all components are the real ones. Each test does what a person would do, such as press Reply, type, press Reply again, and then looks at the page.

**`CommentCard`, `CommentThread` and `ActionButton` have no tests of their own.** They only make sense together, and every integration test goes through them.

**The tests are tested too.** I broke the code on purpose in 39 places, such as an inverted vote, a missing focus call or a wrong sort, and at least one test failed each time. The first round let two breaks through: one led to a new test, the other to removing a check that did nothing.

### Where I changed the design

Some of the design's colours are too faint to meet WCAG 2.2 AA, so I changed these and kept the rest:

| What                           | Design                    | Changed to        |
| ------------------------------ | ------------------------- | ----------------- |
| Delete, and its dialog button  | `#ed6368`, 3.19:1         | `#e5242a`, 4.55:1 |
| The + and − icons              | `#c5c6ef` on grey, 1.53:1 | `#8688cb`, 3.04:1 |
| Hover: Reply, Edit and buttons | `#c5c6ef`, 1.65:1         | `#696cbf`, 4.67:1 |
| Hover: Delete                  | `#ffb8bb`, 1.64:1         | `#b7151b`, 6.70:1 |
| The border of the text fields  | `#e9ebf0`, 1.19:1         | `#8993ae`, 3.07:1 |

### Decisions the brief left open

- **One vote per comment.** Pressing the same button again takes it back. Your vote is stored next to the score, not added to it.
- **Comments are sorted by score when the page loads**, not while you vote. Otherwise a card could jump away from under your finger.
- **A new comment appears at the bottom**, right above the form, until the next visit sorts it.
- **The mention is ordinary text.** It is filled in for you, and you can edit or remove it.
- **An empty comment** gets the browser's own message, because the design has no error state. A mention alone counts as empty.
- **Reply and Edit close their form again** when pressed a second time.

### What tripped me up

**"1 week ago" sometimes became "6 days ago".** The ages in `data.json` became dates when the file arrived, a few milliseconds after the app had noted the current time. The reply was then just under a week old. One integration test failed now and then, which is how I noticed. I wrote a test with a clock that moves on at every call, so it failed every time, and then gave both calculations the same starting time.

**Messages for screen readers got lost.** After a reply, the focus returns to the Reply button and a live region says "Reply added". All tests passed, but the Orca screen reader never said it: a message that arrives together with a focus move is dropped. It now follows 200ms later, in [`useAnnouncement.ts`](./src/hooks/useAnnouncement.ts).

**Closing the dialog has to come before removing it.** If React simply takes the `<dialog>` away, the browser has no chance to return the focus. Every way out, Escape included, now goes through the dialog's `close` event, and only then is it removed.

### What I learned

**An integration test survives a rewrite.** Halfway through I replaced the two states "is replying" and "is editing" by one, because a post is either yours or someone else's. No test had to change.

**A state that starts as `null` keeps the types honest.** The reducer returns early until the comments have loaded, so there is no fake empty user to check for later:

```ts
if (state === null) return state;
```

### Checks

- Comparison with the Figma frames at 375px, 768px and 1440px, with the forms and the dialog open.
- Everything with the keyboard alone in Chromium, Firefox and WebKit, including the focus after each form and the dialog.
- Widths from 320px to 1920px with a browser font of 12px, 16px and 32px, and with a very long link as a comment: no overflow.
- axe-core (WCAG 2.2 A/AA): no violations, with the forms and the dialog open as well.
- A scripted run with the Orca screen reader: vote, reply, cancel and delete.

### Continued development

- Add end-to-end tests with Playwright inside the repository, the next step of the path.
- Build the full-stack version, with an API instead of `localStorage`.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose the reducer, how the data is loaded and saved, one vote per comment, when comments are sorted, and to bring the colours up to AA. Claude wrote the tests, then the code and styles, and drafted this README.
- Scripted checks compared the screens with the Figma frames, broke the code to test the tests, and ran the browser, axe-core and screen reader passes.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
