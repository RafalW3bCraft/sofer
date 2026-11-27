import { useState } from "react";
import { socialError } from "../lib/firebase/social";
export default function SocialComposer({
  label,
  submit,
  disabled = false,
}: {
  label: string;
  submit: (text: string) => Promise<unknown>;
  disabled?: boolean;
}) {
  const [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <form
      className="social-composer"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await submit(text);
          setText("");
        } catch (e) {
          setError(socialError(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        {label}
        <textarea
          rows={3}
          maxLength={2000}
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled || busy}
        />
      </label>
      <div className="social-composer__footer">
        <small>{text.length}/2,000 · five seconds between messages</small>
        <button
          type="submit"
          className="btn btn--primary"
          disabled={disabled || busy || !text.trim()}
        >
          {busy ? "Sending…" : "Post message"}
        </button>
      </div>
      {error && (
        <p role="alert" className="notice notice--error">
          {error}
        </p>
      )}
    </form>
  );
}
