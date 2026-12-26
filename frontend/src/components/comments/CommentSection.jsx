import { useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import { formatDateTime, formatTime } from "../../lib/format";
import { canDeleteComment, canEditComment } from "../../utils/roles";
import { validateComment } from "../../utils/validators";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import { useFetch } from "../../lib/useFetch";

// Comments on one frame: read, add, edit your own, delete your own (admins can delete any).
export default function CommentSection({ postId, onCountChange, getTime, onSeek, isVideo = false, canResolve = false }) {
  const { user } = useAuth();
  const { data, error: loadError, loading, setData } = useFetch(() => api.listComments(postId), `comments-${postId}`);
  const [text, setText] = useState("");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pin, setPin] = useState(true);
  const [markNow, setMarkNow] = useState(0);

  // Reads where the video is right now, so the comment can point at that second.
  function readTime() {
    setMarkNow(Math.floor(getTime?.() ?? 0));
  }

  function seek(seconds) {
    onSeek?.(seconds);
  }

  async function handleResolve(comment) {
    try {
      const res = await api.resolveComment(comment.id, !comment.resolved);
      update(comments.map((c) => (c.id === comment.id ? res.comment : c)));
    } catch (err) {
      setFormError(err.message);
    }
  }

  const comments = data?.comments ?? [];

  function update(next) {
    setData({ comments: next });
    onCountChange?.(next.length);
  }

  // CREATE
  async function handleAdd(e) {
    e.preventDefault();
    const problem = validateComment(text);
    setFormError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const marker = isVideo && pin ? Math.floor(getTime?.() ?? 0) : undefined;
      const res = await api.addComment(postId, text.trim(), marker);
      const next = [...comments, res.comment];
      next.sort((a, b) => (a.time_marker ?? 1e9) - (b.time_marker ?? 1e9));
      update(next);
      setText("");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // UPDATE
  async function handleSave(comment) {
    const problem = validateComment(editText);
    if (problem) {
      setFormError(problem);
      return;
    }
    setBusy(true);
    try {
      const res = await api.editComment(comment.id, editText.trim());
      update(comments.map((c) => (c.id === comment.id ? res.comment : c)));
      setEditingId(null);
      setFormError("");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // DELETE
  async function handleDelete(comment) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await api.deleteComment(comment.id);
      update(comments.filter((c) => c.id !== comment.id));
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <section aria-labelledby="comments-title" className="mt-10 border-t-2 border-ink pt-6">
      <h2 id="comments-title" className="text-3xl">
        {isVideo ? "Feedback" : "Comments"} <span className="text-safe">{comments.length}</span>
      </h2>

      {loading && <Spinner label="Loading comments" />}
      {loadError && <div className="mt-4"><Alert type="error">{loadError}</Alert></div>}

      <ul className="mt-5 divide-y divide-ink/30">
        {comments.map((comment) => (
          <li key={comment.id} className={`flex gap-3.5 py-4 ${comment.resolved ? "opacity-60" : ""}`}>
            <Avatar src={comment.author_avatar} name={comment.author_name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-3">
                {comment.time_marker !== null && (
                  <button
                    type="button"
                    onClick={() => seek(comment.time_marker)}
                    className="label cursor-pointer bg-tape px-2 py-0.5 text-ink! hover:bg-safe hover:text-paper!"
                    title="Jump to this moment"
                  >
                    ▶ {formatTime(comment.time_marker)}
                  </button>
                )}
                <span className="font-semibold">{comment.author_name}</span>
                {comment.resolved && <span className="label text-ok!">✓ resolved</span>}
                <span className="label">
                  {formatDateTime(comment.created_at)}
                  {comment.updated_at !== comment.created_at && " · edited"}
                </span>
              </p>
              {editingId === comment.id ? (
                <div className="mt-2 flex flex-col gap-2">
                  <textarea
                    aria-label="Edit comment"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={3}
                    className="w-full border-2 border-ink bg-transparent p-2.5 focus:border-safe focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <Button className="px-3! py-1.5! text-[0.68rem]!" onClick={() => handleSave(comment)} disabled={busy}>
                      Save
                    </Button>
                    <Button variant="outline" className="px-3! py-1.5! text-[0.68rem]!" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="mt-1 break-words whitespace-pre-wrap">{comment.body}</p>
              )}
              {editingId !== comment.id && (
                <div className="mt-2 flex gap-4">
                  {canEditComment(user, comment) && (
                    <button
                      type="button"
                      className="label cursor-pointer text-ink! underline hover:text-safe!"
                      onClick={() => {
                        setEditingId(comment.id);
                        setEditText(comment.body);
                      }}
                    >
                      Edit
                    </button>
                  )}
                  {canResolve && (
                    <button type="button" className="label cursor-pointer text-ink! underline hover:text-safe!" onClick={() => handleResolve(comment)}>
                      {comment.resolved ? "Reopen" : "Mark resolved"}
                    </button>
                  )}
                  {canDeleteComment(user, comment) && (
                    <button
                      type="button"
                      className="label cursor-pointer text-bad! underline"
                      onClick={() => handleDelete(comment)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!loading && comments.length === 0 && <p className="mt-4 text-ink-2">No comments yet. Say something about this frame.</p>}

      <form onSubmit={handleAdd} noValidate className="mt-6 flex flex-col gap-3">
        <label htmlFor="new-comment" className="label text-ink-2!">Add a comment</label>
        <textarea
          id="new-comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={readTime}
          rows={3}
          placeholder={isVideo ? "Feedback on this moment of the video" : "What do you notice? What would you try?"}
          className="w-full border-2 border-ink bg-transparent p-3 placeholder:text-mute/70 focus:border-safe focus:outline-none"
        />
        {isVideo && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={pin} onChange={(e) => { setPin(e.target.checked); readTime(); }} className="size-4 accent-[var(--color-safe)]" />
            Pin to the video at <strong className="font-mono">{formatTime(markNow)}</strong>
            <button type="button" onClick={readTime} className="label cursor-pointer text-ink! underline">use current time</button>
          </label>
        )}
        {formError && <p role="alert" className="text-sm font-medium text-bad">{formError}</p>}
        <div>
          <Button type="submit" disabled={busy}>Post comment</Button>
        </div>
      </form>
    </section>
  );
}
