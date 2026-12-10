"use client";

import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Centered } from "@/components/Centered";
import { closeRoom, listMessages } from "@/lib/rooms";
import { ensureUserId, supabase } from "@/lib/supabase";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import type { Message } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";

export default function HostPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [state] = useRoom(code);
  const [userId, setUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  const room = state.status === "ready" ? state.room : null;
  const isHost = room !== null && room.owner_id === userId;

  useEffect(() => {
    ensureUserId()
      .then(setUserId)
      .catch(() => setUserId(null));
  }, []);

  useEffect(() => {
    if (!room || !isHost) return;
    listMessages(room.id)
      .then(setMessages)
      .catch((err: Error) => setError(err.message));
    const channel = supabase()
      .channel(`room-${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) =>
          setMessages((prev) =>
            prev.some((m) => m.id === payload.new.id)
              ? prev
              : [...prev, payload.new as Message],
          ),
      )
      .subscribe();
    return () => {
      void supabase().removeChannel(channel);
    };
  }, [room, isHost]);

  if (state.status === "loading") return <Centered title="Opening the room…" />;
  if (state.status === "error")
    return <Centered title="Connection trouble">{state.message}</Centered>;
  if (!room) return <Centered title="This room doesn't exist" />;
  if (userId && !isHost) {
    return (
      <Centered title="Only the host can manage this room">
        <Link className="underline" href={`/r/${code}`}>
          Leave your message instead
        </Link>
      </Centered>
    );
  }

  const template = templateFor(room.occasion);
  const shareUrl =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/r/${room.code}`;

  async function handleClose() {
    if (!room) return;
    setIsClosing(true);
    try {
      await closeRoom(room.id);
      router.push(`/p/${room.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try again.");
      setIsClosing(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(shareUrl);
    setHasCopied(true);
  }

  if (room.status === "closed") {
    return (
      <Centered title="The film is ready">
        <Link
          href={`/p/${room.code}`}
          className="rounded-full bg-ink px-6 py-3 font-semibold text-paper"
        >
          Watch the premiere
        </Link>
      </Centered>
    );
  }

  return (
    <main style={themeStyle(template)} className="flex-1 bg-paper text-ink">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-10 md:grid-cols-[1fr_1.1fr] md:py-16">
        <section className="flex flex-col gap-6">
          <div>
            <p className="text-sm font-medium text-accent">
              {template.label} room · you&apos;re the host
            </p>
            <h1 className="mt-2 font-serif text-5xl leading-tight">
              {template.titleLine(room.honoree)}
            </h1>
          </div>
          <div className="w-fit rounded-3xl bg-white p-5 shadow-xl">
            <QRCodeSVG
              value={shareUrl}
              size={220}
              fgColor={template.colors.film}
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold">Send this link to everyone</p>
            <div className="flex gap-2">
              <input
                readOnly
                value={shareUrl}
                aria-label="Share link"
                className="min-h-12 flex-1 truncate rounded-xl border-2 border-ink/15 bg-white/70 px-3"
              />
              <button
                onClick={handleCopy}
                className="min-h-12 rounded-xl bg-ink px-4 font-semibold text-paper"
              >
                {hasCopied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-3xl">Arriving now</h2>
            <p
              className="text-lg font-semibold tabular-nums"
              aria-live="polite"
            >
              {messages.length} {messages.length === 1 ? "message" : "messages"}
            </p>
          </div>
          <ul className="flex max-h-[46vh] flex-col gap-2 overflow-y-auto">
            {messages.length === 0 && (
              <li className="rounded-2xl border-2 border-dashed border-ink/15 p-6 text-center opacity-70">
                Messages appear here the moment someone sends one.
              </li>
            )}
            {[...messages].reverse().map((m) => (
              <li
                key={m.id}
                className="anim-rise rounded-2xl bg-white/80 p-4 shadow-sm"
              >
                <p className="font-semibold">
                  {m.author_name}
                  {m.photo_path ? " · 📷" : ""}
                </p>
                <p className="line-clamp-2 opacity-80">{m.body}</p>
              </li>
            ))}
          </ul>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-red-800"
            >
              {error}
            </p>
          )}

          {isConfirming ? (
            <div className="flex flex-col gap-3 rounded-2xl bg-film p-5 text-glow">
              <p>
                Closing locks the link. Nobody else can add a message after
                this.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleClose}
                  disabled={isClosing}
                  className="min-h-12 flex-1 rounded-full bg-accent font-semibold text-white disabled:opacity-50"
                >
                  {isClosing ? "Rolling the film…" : "Close and premiere"}
                </button>
                <button
                  onClick={() => setIsConfirming(false)}
                  className="min-h-12 rounded-full px-5 underline"
                >
                  Not yet
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsConfirming(true)}
              disabled={messages.length === 0}
              className="min-h-14 rounded-full bg-ink text-lg font-semibold text-paper shadow-lg disabled:opacity-40"
            >
              Close the room and premiere
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
