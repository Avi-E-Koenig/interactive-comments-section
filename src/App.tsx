import { useEffect, useReducer, useRef, useState } from 'react';
import { fetchDiscussion } from './comments/fetchDiscussion';
import { reducer } from './comments/reducer';
import { readSaved, save } from './comments/storage';
import { CommentForm } from './components/CommentForm/CommentForm';
import { CommentThread } from './components/CommentThread/CommentThread';
import { DeleteDialog } from './components/DeleteDialog/DeleteDialog';
import { useNow } from './useNow';
import './App.css';

export function App() {
  const [discussion, dispatch] = useReducer(reducer, null, readSaved);
  const [loadFailed, setLoadFailed] = useState(false);
  const [announcement, setAnnouncement] = useState({ key: 0, text: '' });
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const now = useNow();
  // The ages in data.json count back from here. A later time would turn "1 week ago" into 6 days
  const [openedAt] = useState(now);

  const needsLoading = discussion === null && !loadFailed;

  useEffect(() => {
    if (!needsLoading) return;
    let isCurrent = true;
    fetchDiscussion(openedAt)
      .then((loaded) => isCurrent && dispatch({ type: 'loaded', discussion: loaded }))
      .catch(() => isCurrent && setLoadFailed(true));
    return () => {
      isCurrent = false;
    };
  }, [needsLoading, openedAt]);

  useEffect(() => {
    if (discussion) save(discussion);
  }, [discussion]);

  function announce(text: string) {
    setAnnouncement(({ key }) => ({ key: key + 1, text }));
  }

  function addComment(content: string) {
    dispatch({ type: 'commentAdded', content, createdAt: Date.now() });
    announce('Comment added');
  }

  function addReply(to: number, content: string) {
    dispatch({ type: 'replyAdded', to, content, createdAt: Date.now() });
    announce('Reply added');
  }

  function edit(id: number, content: string) {
    dispatch({ type: 'edited', id, content });
    announce('Comment updated');
  }

  function confirmDelete(id: number) {
    dispatch({ type: 'deleted', id });
    setDeletingId(null);
    announce('Comment deleted');
    // The Delete button goes away with its card, which would drop the keyboard focus
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <div className="page">
      <main className="page__main">
        <h1 className="visually-hidden" tabIndex={-1} ref={heading}>
          Comments
        </h1>
        {needsLoading && <p>Loading comments…</p>}
        {loadFailed && (
          <div role="alert">
            <p>The comments couldn't be loaded.</p>
            <button className="page__retry" type="button" onClick={() => setLoadFailed(false)}>
              Try again
            </button>
          </div>
        )}
        {discussion && (
          <>
            <ul className="page__comments">
              {discussion.comments.map((comment) => (
                <li key={comment.id}>
                  <CommentThread
                    comment={comment}
                    currentUser={discussion.currentUser}
                    now={now}
                    onVote={(id, vote) => dispatch({ type: 'voted', id, vote })}
                    onReply={addReply}
                    onEdit={edit}
                    onDelete={setDeletingId}
                  />
                </li>
              ))}
            </ul>
            <CommentForm
              author={discussion.currentUser}
              label="Add a comment"
              submitLabel="Send"
              onSubmit={addComment}
            />
          </>
        )}
        <div className="visually-hidden" aria-live="polite">
          {/* The key makes a new element each time, so a repeated message is read again */}
          <p key={announcement.key}>{announcement.text}</p>
        </div>
      </main>

      {deletingId !== null && (
        <DeleteDialog
          onConfirm={() => confirmDelete(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}

      <footer className="attribution">
        <p>
          Challenge by <a href="https://www.frontendmentor.io?ref=challenge">Frontend Mentor</a>.
          Coded by <a href="https://github.com/Avi-E-Koenig">Avi Koenig</a>.
        </p>
      </footer>
    </div>
  );
}
