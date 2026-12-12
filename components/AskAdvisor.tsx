"use client";

import { useId, useRef, useState } from "react";

// "Ask about this property": a chat with the J&M Property Advisor about the one
// property on this page, and a short form to ask James and Miriam for a showing.

type Turn = { role: "user" | "assistant"; content: string };

const starters = ["What do we know about this home?", "What might it cost to own?", "What isn't known yet?"];

export function AskAdvisor({ listingId, tools, name }: { listingId: string; tools?: string; name: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [form, setForm] = useState<"closed" | "open" | "sent">("closed");
  const [formError, setFormError] = useState("");
  const inputId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  async function ask(question: string) {
    const q = question.trim().slice(0, 400);
    if (!q || busy) return;
    const history = turns.slice(-6).map((t) => ({ role: t.role, content: t.content.slice(0, 800) }));
    setTurns((t) => [...t, { role: "user", content: q }]);
    setText("");
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/advisor/ask/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listingId, question: q, history, tools }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (res.ok && data.answer) setTurns((t) => [...t, { role: "assistant", content: data.answer as string }]);
      else
        setNote(
          data.error === "not-connected"
            ? "The advisor is not connected in this preview yet."
            : "The advisor could not answer just now. Please try again, or call us.",
        );
    } catch {
      setNote("The advisor could not answer just now. Please try again, or call us.");
    } finally {
      setBusy(false);
    }
  }

  async function sendLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setFormError("");
    setBusy(true);
    try {
      const res = await fetch("/api/advisor/lead/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          listingId,
          kind: "showing",
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          phone: String(f.get("phone") ?? "") || undefined,
          message: String(f.get("message") ?? "") || undefined,
          consent: f.get("consent") === "on",
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) setForm("sent");
      else
        setFormError(
          data.error === "not-connected"
            ? "Requests are not connected in this preview yet. Please call us."
            : (data.error ?? "We could not send your request. Please call us."),
        );
    } catch {
      setFormError("We could not send your request. Please call us.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel-ask advisor">
      <p className="panel-ask-title">Ask about this property</p>
      <p className="advisor-about">
        {name} is an AI assistant. It answers from this page’s recorded facts, says when it doesn’t know, and can’t give
        valuations or advice on loans, law or tax.
      </p>

      <div className="advisor-log" role="log" aria-live="polite" aria-label={`Conversation with ${name}`} tabIndex={0}>
        {turns.length === 0 ? <p className="advisor-empty">Ask a question, or start with one of these.</p> : null}
        {turns.map((t, i) => (
          <p key={i} className={`advisor-turn advisor-${t.role}`}>
            <span className="advisor-who">{t.role === "user" ? "You" : name}</span>
            {t.content}
          </p>
        ))}
        {busy && form !== "open" ? <p className="advisor-turn advisor-assistant">Thinking…</p> : null}
      </div>
      {note ? (
        <p className="advisor-note" role="status">
          {note}
        </p>
      ) : null}

      {turns.length === 0 ? (
        <div className="advisor-starters">
          {starters.map((s) => (
            <button key={s} type="button" onClick={() => ask(s)} disabled={busy}>
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="advisor-form"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
      >
        <label htmlFor={inputId}>Your question</label>
        <div className="advisor-row">
          <input id={inputId} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} autoComplete="off" />
          <button type="submit" disabled={busy || !text.trim()}>
            Ask
          </button>
        </div>
      </form>

      {form === "closed" ? (
        <button type="button" className="advisor-handoff" onClick={() => setForm("open")}>
          Ask James &amp; Miriam for a showing
        </button>
      ) : null}
      {form === "open" ? (
        <form ref={formRef} className="advisor-lead" onSubmit={sendLead}>
          <p className="advisor-lead-title">Request a showing</p>
          <label>
            Name
            <input name="name" required maxLength={100} autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required maxLength={200} autoComplete="email" />
          </label>
          <label>
            Phone (optional)
            <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
          </label>
          <label>
            Message (optional)
            <textarea name="message" maxLength={600} rows={3} />
          </label>
          <label className="advisor-consent">
            <input name="consent" type="checkbox" required />
            <span>I agree to be contacted by James and Miriam Papagno about this property.</span>
          </label>
          {formError ? (
            <p className="advisor-note" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="advisor-row">
            <button type="submit" disabled={busy}>
              Send request
            </button>
            <button type="button" className="advisor-cancel" onClick={() => setForm("closed")}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      {form === "sent" ? (
        <p className="advisor-note" role="status">
          Thank you. Your request has been sent to James and Miriam.
        </p>
      ) : null}
    </div>
  );
}
