"use client";

import Link from "next/link";
import { roomBackdrop } from "@/lib/backdrop";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Centered } from "@/components/Centered";
import { HostMessageList } from "@/components/HostMessageList";
import { HostShare } from "@/components/HostShare";
import { closeRoom, listMessages } from "@/lib/rooms";
import { useHostSession } from "@/lib/auth";
import { errorKeyOf, type ErrorKey } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { ensureUserId, supabase } from "@/lib/supabase";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import type { Message } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";
import { FilmLoader } from "@/components/FilmLoader";

export default function HostPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [state] = useRoom(code);
  const [userId, setUserId] = useState<string | null>(null);
  const session = useHostSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const { t } = useT();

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
      .catch((err: unknown) => setError(errorKeyOf(err)));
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

  if (state.status === "loading") return <FilmLoader label={t.states.openingRoom} />;
  if (state.status === "error")
    return (
      <Centered title={t.states.connectionTrouble}>
        {t.errors[state.errorKey]}
      </Centered>
    );
  if (!room) return <Centered title={t.states.roomMissing} />;
  if (userId && !isHost) {
    return (
      <Centered title={t.host.notHost}>
        <Link className="underline" href={`/r/${code}`}>
          {t.host.leaveInstead}
        </Link>
        {session.status === "guest" && (
          <Link className="font-semibold underline" href="/">
            {t.host.signInHost}
          </Link>
        )}
      </Centered>
    );
  }

  const template = templateFor(room.occasion);
  const copy = t.occasions[room.occasion];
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
      setError(errorKeyOf(err));
      setIsClosing(false);
    }
  }

  if (room.status === "closed") {
    return (
      <Centered title={t.host.ready}>
        <Link
          href={`/p/${room.code}`}
          className="rounded-full bg-ink px-6 py-3 font-semibold text-paper"
        >
          {t.host.watchPremiere}
        </Link>
      </Centered>
    );
  }

  const count = messages.length;

  return (
    <main style={themeStyle(template)} className="flex-1 bg-paper text-ink">
      <div className="md:mx-auto md:grid md:max-w-6xl md:grid-cols-[1fr_1.05fr] md:gap-10 md:px-6 md:py-10">
        <header className="relative h-[40vh] min-h-72 overflow-hidden md:sticky md:top-10 md:h-[calc(100dvh-5rem)] md:rounded-[2rem]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static occasion photo */}
          <img src={roomBackdrop(room)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
          <Link
            href="/films"
            className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] z-10 flex min-h-11 items-center gap-1.5 rounded-full bg-black/40 px-4 text-[15px] font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-black/55"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3L5 8l5 5" />
            </svg>
            {t.account.myFilms}
          </Link>
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 pb-10 text-white md:p-8">
            <p className="text-sm font-medium text-white/80">
              {t.host.hosting(copy.label)}
            </p>
            <h1 className="font-serif text-[2.6rem] leading-[1.05] md:text-6xl">
              {copy.titleLine(room.honoree)}
            </h1>
          </div>
        </header>

        <div className="relative -mt-6 flex flex-col gap-8 rounded-t-[1.75rem] bg-paper px-5 pb-40 pt-7 md:mt-0 md:rounded-none md:px-0 md:pb-10 md:pt-0">
          <HostShare
            shareUrl={shareUrl}
            honoree={room.honoree}
            qrColor={template.colors.film}
          />

          <section aria-labelledby="arriving" className="flex flex-col gap-3">
            <div className="flex items-end justify-between">
              <h2 id="arriving" className="font-serif text-3xl">
                {t.host.arriving}
              </h2>
              <p aria-live="polite" className="flex items-baseline gap-1.5">
                <span key={count} className="anim-rise inline-block text-3xl font-semibold tabular-nums text-accent">
                  {count}
                </span>
                <span className="text-sm opacity-70">
                  {t.host.messagesWord(count)}
                </span>
              </p>
            </div>
            <HostMessageList messages={messages} />
          </section>

          {error && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-red-800">
              {t.errors[error]}
            </p>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-paper/90 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md md:static md:mx-auto md:max-w-6xl md:border-0 md:bg-transparent md:px-6 md:pb-10 md:backdrop-blur-none">
        {isConfirming ? (
          <div className="flex flex-col gap-3 rounded-3xl bg-film p-4 text-glow md:ml-auto md:max-w-[calc(50%-1.25rem)]">
            <p className="text-[15px] leading-snug">
              {t.host.closeWarning}
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleClose}
                disabled={isClosing}
                className="min-h-12 flex-1 rounded-full bg-accent font-semibold text-white disabled:opacity-50"
              >
                {isClosing ? t.host.closing : t.host.closeConfirm}
              </button>
              <button
                onClick={() => setIsConfirming(false)}
                className="min-h-12 rounded-full px-5 font-medium underline"
              >
                {t.host.notYet}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsConfirming(true)}
            disabled={count === 0}
            className="flex min-h-14 w-full items-center justify-center rounded-full bg-ink text-lg font-semibold text-paper shadow-[0_12px_30px_rgba(0,0,0,0.25)] transition active:scale-[0.99] disabled:opacity-40 md:ml-auto md:max-w-[calc(50%-1.25rem)]"
          >
            {count === 0 ? t.host.waiting : t.host.closeCta}
          </button>
        )}
      </div>
    </main>
  );
}
