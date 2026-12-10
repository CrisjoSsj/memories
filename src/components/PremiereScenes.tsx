"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useT } from "@/lib/i18n";
import { photoUrl } from "@/lib/supabase";
import type { Message } from "@/lib/types";

function OccasionBackdrop({ photo }: { photo: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- static occasion photo, animated full-bleed */}
      <img
        src={photo}
        alt=""
        className="anim-kenburns absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0.85)_75%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/60" />
    </>
  );
}

export function Poster({
  honoree,
  dedication,
  authorCount,
  photo,
  onPlay,
  share,
}: {
  honoree: string;
  dedication: string;
  authorCount: number;
  photo: string;
  onPlay: () => void;
  share: ReactNode;
}) {
  const { t } = useT();
  return (
    <div
      style={{ "--scene-ms": "20000ms" } as CSSProperties}
      className="absolute inset-0 z-40 overflow-hidden"
    >
      <OccasionBackdrop photo={photo} />
      <LanguageSwitch className="absolute right-4 top-[calc(7vh+0.75rem)] z-10" />
      <div className="relative flex h-full flex-col items-center justify-end gap-5 px-6 pb-[max(12vh,env(safe-area-inset-bottom))] text-center sm:justify-center sm:pb-0">
        <h1 className="anim-rise max-w-3xl font-serif text-5xl italic leading-[1.05] text-white sm:text-7xl">
          {t.premiere.filmFor(honoree)}
        </h1>
        <p className="anim-fade text-lg text-white/85 sm:text-xl">
          {t.premiere.from(authorCount)}
        </p>
        <p className="anim-fade font-serif text-2xl italic text-glow [animation-delay:600ms]">
          {dedication}
        </p>
        <div className="mt-2 flex w-full max-w-xs flex-col gap-3">
          <button
            onClick={onPlay}
            className="flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-white text-lg font-semibold text-black shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition motion-safe:hover:scale-[1.03] focus-visible:outline-white"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11.04-6.86a1 1 0 0 0 0-1.72L9.5 4.28A1 1 0 0 0 8 5.14Z" />
            </svg>
            {t.premiere.play}
          </button>
          {share}
        </div>
        <p className="text-sm text-white/60">{t.premiere.sound}</p>
      </div>
    </div>
  );
}

export function TitleScene({
  template,
  label,
  photo,
}: {
  template: string;
  label: string;
  photo: string;
}) {
  return (
    <div className="relative h-full overflow-hidden">
      <OccasionBackdrop photo={photo} />
      <div className="relative flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="anim-fade text-xs font-semibold uppercase tracking-[0.35em] text-glow/80">
          {label}
        </p>
        <h2 className="anim-rise max-w-4xl font-serif text-6xl italic leading-[1.05] text-white sm:text-8xl">
          {template}
        </h2>
      </div>
    </div>
  );
}

function VideoClip({
  path,
  isPaused,
  onEnd,
}: {
  path: string;
  isPaused: boolean;
  onEnd: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (isPaused) video.pause();
    else void video.play().catch(() => undefined);
  }, [isPaused]);
  return (
    <video
      ref={ref}
      src={photoUrl(path)}
      autoPlay
      playsInline
      onEnded={onEnd}
      onError={onEnd}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

export function MessageScene({
  message,
  isPaused,
  onVideoEnd,
}: {
  message: Message;
  isPaused: boolean;
  onVideoEnd: () => void;
}) {
  if (message.video_path) {
    return (
      <div className="relative h-full bg-black">
        <VideoClip path={message.video_path} isPaused={isPaused} onEnd={onVideoEnd} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <div className="absolute inset-x-0 bottom-[12vh] flex flex-col items-center gap-2 px-4 text-center sm:px-16">
          <p className="anim-fade text-lg font-semibold text-white/90 [animation-delay:400ms]">
            {message.author_name}
          </p>
          <p className="anim-fade line-clamp-2 max-w-2xl rounded-xl bg-black/55 px-4 py-2 text-lg leading-snug text-white backdrop-blur-sm [animation-delay:900ms] sm:text-xl">
            {message.body}
          </p>
        </div>
      </div>
    );
  }
  const hasPhoto = Boolean(message.photo_path);
  return (
    <div className="relative h-full">
      {message.photo_path && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- remote user photo, animated full-bleed */}
          <img
            src={photoUrl(message.photo_path)}
            alt=""
            className="anim-kenburns absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
        </>
      )}
      <div
        className={`relative flex h-full flex-col gap-5 px-6 sm:px-16 ${
          hasPhoto
            ? "justify-end pb-[16vh]"
            : "items-center justify-center text-center"
        }`}
      >
        {!hasPhoto && (
          <span
            aria-hidden="true"
            className="anim-fade font-serif text-[9rem] leading-none text-accent"
          >
            &ldquo;
          </span>
        )}
        <p className="anim-rise max-w-4xl font-serif text-3xl italic leading-snug sm:text-5xl">
          {message.body}
        </p>
        <p className="anim-fade text-xl font-medium text-accent [animation-delay:900ms]">
          — {message.author_name}
        </p>
      </div>
    </div>
  );
}

export function CreditsScene({
  honoree,
  messages,
  photo,
}: {
  honoree: string;
  messages: Message[];
  photo: string;
}) {
  const { t } = useT();
  const names = Array.from(new Set(messages.map((m) => m.author_name)));
  return (
    <div className="relative flex h-full justify-center overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote cover or static occasion photo */}
      <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm" />
      <div className="absolute inset-0 bg-black/60" />
      <div className="anim-credits relative flex flex-col items-center gap-10 pt-[60vh] text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-accent">
            {t.premiere.starring}
          </p>
          <p className="font-serif text-5xl italic">{honoree}</p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm uppercase tracking-[0.35em] text-accent">
            {t.premiere.withLove}
          </p>
          {names.map((name) => (
            <p key={name} className="font-serif text-3xl">
              {name}
            </p>
          ))}
        </div>
        <p className="text-sm uppercase tracking-[0.35em] opacity-70">
          {t.premiere.madeWith}
        </p>
      </div>
    </div>
  );
}
