"use client";

import { useState } from "react";
import type { Lang } from "@/lib/gym";
import { tx } from "@/lib/i18n";

type Msg = { role: "user" | "assistant"; content: string };
type Pending = {
  type: string;
  [key: string]: unknown;
};
type Card = { kind: string; title: string; lines: string[] };
type Reply = { reply: string; pending: Pending | null; links: { href: string; label: string }[]; cards?: Card[] };

export function CoachChat({ lang, name }: { lang: Lang; name: string }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: tx(
        lang,
        `Hello ${name}. Ask in English or Telugu. Try “today’s workout”, “bench 3x10 at 40kg”, or “book tomorrow 6pm”.`,
        `నమస్కారం ${name}. ఇంగ్లీషులోనైనా తెలుగులోనైనా అడగండి. “ఈ రోజు వ్యాయామం”, “బెంచ్ 3x10 40kg”, “రేపు సాయంత్రం 6 బుక్” అని చెప్పొచ్చు.`,
      ),
    },
  ]);
  const [text, setText] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);

  async function send(nextMessages: Msg[], confirm?: Pending | null) {
    setBusy(true);
    setPending(null);
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.filter((m) => m.role === "user" || m.role === "assistant").slice(-12), lang, confirm: confirm ?? null }),
      });
      const data = (await response.json()) as Reply;
      setMessages((current) => [...current, { role: "assistant", content: data.reply || tx(lang, "Try again in a moment.", "కాసేపు తర్వాత మళ్లీ ప్రయత్నించండి.") }]);
      setPending(data.pending);
      setCards(data.cards ?? []);
      if (data.links?.length) {
        setMessages((current) => [
          ...current,
          { role: "assistant", content: data.links.map((link) => `${link.label}: ${link.href}`).join("\n") },
        ]);
      }
    } catch {
      setMessages((current) => [...current, { role: "assistant", content: tx(lang, "The coach could not answer. Try again.", "కోచ్ సమాధానం ఇవ్వలేకపోయాడు. మళ్లీ ప్రయత్నించండి.") }]);
    } finally {
      setBusy(false);
    }
  }

  const chips = lang === "te"
    ? ["ఈ రోజు వ్యాయామం", "నా ఫీజు", "రేపు సాయంత్రం 6 బుక్", "ప్రోటీన్ ఎంత"]
    : ["Today’s workout", "My fees", "Book tomorrow 6pm", "How much protein?"];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2" aria-live="polite">
        {messages.map((message, index) => (
          <p key={index} className={`max-w-[95%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-base ${message.role === "user" ? "ml-auto bg-gold text-ink" : "card"}`}>
            {message.content}
          </p>
        ))}
      </div>
      {cards.length ? (
        <div className="grid gap-2">
          {cards.map((card) => (
            <article key={card.kind + card.title} className="card p-3">
              <p className="text-sm font-bold text-gold">{card.title}</p>
              <ul className="mt-1 text-sm">{card.lines.map((line) => <li key={line}>{line}</li>)}</ul>
            </article>
          ))}
        </div>
      ) : null}
      {pending ? (
        <div className="card flex gap-2 p-3">
          <button className="btn btn-gold flex-1" type="button" disabled={busy} onClick={() => send(messages, pending)}>
            {tx(lang, "Confirm", "నిర్ధారించండి")}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setPending(null)}>
            {tx(lang, "Not now", "వద్దు")}
          </button>
        </div>
      ) : null}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="btn btn-ghost shrink-0"
            onClick={() => {
              const next = [...messages, { role: "user" as const, content: chip }];
              setMessages(next);
              void send(next);
            }}
          >
            {chip}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const content = text.trim();
          if (!content) return;
          const next = [...messages, { role: "user" as const, content }];
          setMessages(next);
          setText("");
          void send(next);
        }}
      >
        <label className="sr-only" htmlFor="coach-text">{tx(lang, "Message", "సందేశం")}</label>
        <input id="coach-text" className="field" value={text} onChange={(event) => setText(event.target.value)} placeholder={tx(lang, "Ask the coach", "కోచ్‌ని అడగండి")} />
        <button className="btn btn-gold" type="submit" disabled={busy}>{tx(lang, "Send", "పంపు")}</button>
      </form>
    </div>
  );
}
