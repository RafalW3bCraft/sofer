import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useFirebaseAuth } from "../lib/firebase/auth";
import {
  sendPost,
  socialError,
  watchPosts,
  watchThread,
  type SocialPost,
} from "../lib/firebase/social";
import { previewReplies } from "../../../shared/social";
import SocialComposer from "../components/SocialComposer";
import SocialPostCard from "../components/SocialPostCard";

export default function Community() {
  const { threadId } = useParams(),
    auth = useFirebaseAuth();
  const [posts, setPosts] = useState<SocialPost[]>([]),
    [thread, setThread] = useState<SocialPost | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [showAll, setShowAll] = useState(false);
  useEffect(() => {
    setLoading(true);
    setError("");
    setPosts([]);
    setThread(null);
    setShowAll(false);
    let stop = () => {},
      stopThread = () => {},
      active = true;
    const fail = (e: unknown) => {
      if (active) {
        setError(socialError(e));
        setLoading(false);
      }
    };
    const timer = setTimeout(() => {
      if (active) {
        setLoading(false);
        setError(
          "Still connecting. Check your connection or reload to try again.",
        );
      }
    }, 15000);
    try {
      stop = watchPosts(
        threadId ? `communityThreads/${threadId}/replies` : "communityThreads",
        threadId ? 50 : 20,
        (items) => {
          if (active) {
            setPosts(items);
            setLoading(false);
            setError("");
            clearTimeout(timer);
          }
        },
        fail,
      );
      if (threadId) stopThread = watchThread(threadId, setThread, fail);
    } catch (e) {
      fail(e);
    }
    return () => {
      active = false;
      clearTimeout(timer);
      stop();
      stopThread();
    };
  }, [threadId]);
  const chronological = [...posts].reverse();
  const previewIds = new Set(previewReplies(chronological).map((p) => p.id));
  const visible = threadId
    ? chronological.filter((p) => showAll || previewIds.has(p.id))
    : posts;
  return (
    <section className="page social-page">
      <div className="social-page__heading">
        <div>
          <p className="eyebrow">Learn together</p>
          <h1>{threadId ? "Community discussion" : "Community"}</h1>
        </div>
        <Link className="btn" to="/messenger">
          Open Messenger
        </Link>
      </div>
      <p>
        Ask about Arabic, share a small win, or practise together. Posts are
        public and written by learners; they are not reviewed lesson material.
      </p>
      <p className="settings-help">
        Use a nickname, avoid personal information, and be respectful. Reports
        are saved for moderator review; responses are not immediate.
      </p>
      {threadId && <Link to="/community">← All discussions</Link>}
      {error && (
        <p role="alert" className="notice notice--error">
          {error}
        </p>
      )}
      {loading && <p role="status">Loading discussions…</p>}
      {thread && (
        <SocialPostCard
          post={thread}
          path={`communityThreads/${thread.id}`}
          uid={auth.user?.uid}
        />
      )}
      {!loading && threadId && !thread && !error && (
        <p>This discussion could not be found.</p>
      )}
      {!auth.user ? (
        <p className="notice">
          <Link to="/settings">Sign in or create an account</Link> to post and
          report. You can read discussions as a guest.
        </p>
      ) : (
        (!threadId || (thread && !thread.deleted)) && (
          <SocialComposer
            key={threadId ?? "new"}
            label={threadId ? "Your reply" : "Start a discussion"}
            submit={(text) =>
              sendPost(
                threadId
                  ? `communityThreads/${threadId}/replies`
                  : "communityThreads",
                text,
              )
            }
          />
        )
      )}
      {!loading && !error && posts.length === 0 && (
        <p className="social-empty">
          {threadId
            ? "No replies yet. Add a thoughtful first reply."
            : "No discussions yet. Start with a question or a learning win."}
        </p>
      )}
      <section
        className="social-feed"
        aria-label={threadId ? "Replies" : "Discussions"}
      >
        {visible.map((p) => (
          <SocialPostCard
            key={p.id}
            post={p}
            uid={auth.user?.uid}
            path={
              threadId
                ? `communityThreads/${threadId}/replies/${p.id}`
                : `communityThreads/${p.id}`
            }
            threadLink={threadId ? undefined : `/community/${p.id}`}
          />
        ))}
      </section>
      {threadId && posts.length > 3 && (
        <button
          type="button"
          className="btn"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll
            ? "Show latest three replies"
            : `Show all ${posts.length} loaded replies`}
        </button>
      )}
      <small className="settings-help">
        {threadId
          ? "Showing up to 50 recent replies."
          : "Showing the 20 most recent discussions."}
      </small>
    </section>
  );
}
