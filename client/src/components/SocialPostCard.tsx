import { useState } from "react";
import { Link } from "react-router-dom";
import {
  deletePost,
  reportPost,
  socialError,
  type SocialPost,
} from "../lib/firebase/social";
export default function SocialPostCard({
  post,
  path,
  uid,
  threadLink,
}: {
  post: SocialPost;
  path: string;
  uid?: string;
  threadLink?: string;
}) {
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState(false),
    [reported, setReported] = useState(false);
  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    try {
      await action();
      setNotice(message);
      setConfirm(false);
    } catch (e) {
      setNotice(socialError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="social-post">
      <header>
        <strong>{post.authorLabel}</strong>
        <small>
          {post.createdAt
            ? new Date(post.createdAt).toLocaleString()
            : "Sending…"}
        </small>
      </header>
      <p className="social-post__text" dir="auto">
        {post.text}
      </p>
      <div className="social-post__actions">
        {threadLink && <Link to={threadLink}>Open discussion</Link>}
        {uid && !post.deleted && (
          <button
            type="button"
            className="btn btn--ghost"
            disabled={busy || reported}
            onClick={() =>
              void act(async () => {
                await reportPost(path);
                setReported(true);
              }, "Report saved for moderator review.")
            }
          >
            {reported ? "Reported" : "Report"}
          </button>
        )}
        {uid === post.authorId &&
          !post.deleted &&
          (confirm ? (
            <>
              <button
                type="button"
                className="btn btn--danger"
                disabled={busy}
                onClick={() =>
                  void act(() => deletePost(path), "Message removed.")
                }
              >
                Confirm remove
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setConfirm(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setConfirm(true)}
            >
              Remove my message
            </button>
          ))}
      </div>
      {notice && <p role="status">{notice}</p>}
    </article>
  );
}
