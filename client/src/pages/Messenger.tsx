import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFirebaseAuth } from "../lib/firebase/auth";
import {
  sendPost,
  setBlocked,
  socialError,
  startConversation,
  watchBlocked,
  watchConversations,
  watchPosts,
  type Conversation,
  type SocialPost,
} from "../lib/firebase/social";
import SocialComposer from "../components/SocialComposer";
import SocialPostCard from "../components/SocialPostCard";

export default function Messenger() {
  const auth = useFirebaseAuth(),
    uid = auth.user?.uid;
  const [conversations, setConversations] = useState<Conversation[]>([]),
    [selected, setSelected] = useState(""),
    [posts, setPosts] = useState<SocialPost[]>([]),
    [contact, setContact] = useState(""),
    [blocked, setBlock] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  useEffect(() => {
    setConversations([]);
    setSelected("");
    setPosts([]);
    setError("");
    if (!uid) return;
    let stop = () => {};
    try {
      stop = watchConversations(setConversations, (e) =>
        setError(socialError(e)),
      );
    } catch (e) {
      setError(socialError(e));
    }
    return stop;
  }, [uid]);
  useEffect(() => {
    setPosts([]);
    setBlock(false);
    setError("");
    if (!uid || !selected) return;
    let stop = () => {},
      stopBlock = () => {},
      active = true;
    setLoading(true);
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
          "Still connecting. Check your connection or reopen this conversation.",
        );
      }
    }, 15000);
    try {
      stop = watchPosts(
        `conversations/${selected}/messages`,
        50,
        (items) => {
          if (active) {
            setPosts([...items].reverse());
            setLoading(false);
            clearTimeout(timer);
          }
        },
        fail,
      );
      stopBlock = watchBlocked(selected, setBlock, fail);
    } catch (e) {
      fail(e);
    }
    return () => {
      active = false;
      clearTimeout(timer);
      stop();
      stopBlock();
    };
  }, [uid, selected]);
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(socialError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="page social-page">
      <div className="social-page__heading">
        <div>
          <p className="eyebrow">A little encouragement</p>
          <h1>Messenger</h1>
        </div>
        <Link to="/community" className="btn">
          Community
        </Link>
      </div>
      <p>
        Talk with a learning partner using their contact code. Only the two
        participants can access a conversation through the app.
      </p>
      <p className="settings-help">
        Messages are stored in Firebase and are not end-to-end encrypted.
        Project operators can access stored data for moderation. Share your code
        only with people you want to hear from.
      </p>
      {!uid ? (
        <p className="notice">
          <Link to="/settings">Sign in or create an account</Link> to use
          Messenger. Guest learning stays available.
        </p>
      ) : (
        <>
          <div className="settings-card">
            <label>
              Your contact code
              <input readOnly value={uid} onFocus={(e) => e.target.select()} />
            </label>
            <small>
              Select the code to copy and share it with your partner.
            </small>
          </div>
          <form
            className="social-contact"
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                const id = await startConversation(contact);
                setSelected(id);
                setContact("");
              });
            }}
          >
            <label>
              Partner’s contact code
              <input
                required
                value={contact}
                maxLength={128}
                autoComplete="off"
                onChange={(e) => setContact(e.target.value)}
              />
            </label>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={busy || !contact.trim()}
            >
              Open conversation
            </button>
          </form>
          {error && (
            <p role="alert" className="notice notice--error">
              {error}
            </p>
          )}
          <div className="messenger-layout">
            <aside aria-label="Conversations" className="messenger-list">
              <h2>Your conversations</h2>
              {conversations.length === 0 && (
                <p>No conversations yet. Ask a partner for their code.</p>
              )}
              {conversations.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className="btn"
                  aria-pressed={selected === c.id}
                  onClick={() => setSelected(c.id)}
                >
                  Learner {c.members.find((m) => m !== uid)?.slice(0, 6)}
                </button>
              ))}
              <small>Up to 30 conversations.</small>
            </aside>
            <section
              aria-label="Selected conversation"
              className="messenger-chat"
            >
              {!selected ? (
                <p className="social-empty">
                  Choose a conversation or start one with a partner’s code.
                </p>
              ) : (
                <>
                  <div className="social-page__heading">
                    <h2>Conversation</h2>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      disabled={busy}
                      onClick={() =>
                        void act(() => setBlocked(selected, !blocked))
                      }
                    >
                      {blocked ? "Unblock conversation" : "Block conversation"}
                    </button>
                  </div>
                  {blocked && (
                    <p className="notice">
                      You blocked this conversation. Neither participant can
                      send messages until you unblock it.
                    </p>
                  )}
                  {loading && <p role="status">Loading messages…</p>}
                  {!loading && posts.length === 0 && (
                    <p>No messages yet. Say hello.</p>
                  )}
                  <div className="social-feed" role="log" aria-label="Messages">
                    {posts.map((p) => (
                      <SocialPostCard
                        key={p.id}
                        post={p}
                        uid={uid}
                        path={`conversations/${selected}/messages/${p.id}`}
                      />
                    ))}
                  </div>
                  <SocialComposer
                    key={selected}
                    label="Your message"
                    disabled={blocked}
                    submit={(text) =>
                      sendPost(`conversations/${selected}/messages`, text)
                    }
                  />
                  <small>
                    Showing the 50 most recent messages. Removing a message
                    replaces its text for both participants.
                  </small>
                </>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  );
}
