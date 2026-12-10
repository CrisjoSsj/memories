import { photoUrl } from "@/lib/supabase";
import type { Message } from "@/lib/types";

export function Poster({
  title,
  count,
  onPlay,
}: {
  title: string;
  count: number;
  onPlay: () => void;
}) {
  return (
    <div className="relative z-40 flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <p className="anim-fade text-sm font-medium uppercase tracking-[0.3em] text-accent">
        A Memories premiere
      </p>
      <h1 className="anim-rise max-w-3xl font-serif text-5xl italic leading-tight sm:text-7xl">
        {title}
      </h1>
      <p className="anim-fade text-lg opacity-80">
        {count} {count === 1 ? "message" : "messages"} from the people who love
        them
      </p>
      <button
        onClick={onPlay}
        className="min-h-14 rounded-full bg-accent px-8 text-lg font-semibold text-white shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition hover:scale-[1.03]"
      >
        ▶ Play the premiere
      </button>
      <p className="text-sm opacity-60">Turn your sound on.</p>
    </div>
  );
}

export function TitleScene({ template, label }: { template: string; label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="anim-fade text-sm uppercase tracking-[0.35em] text-accent">
        {label}
      </p>
      <h2 className="anim-rise max-w-4xl font-serif text-6xl italic leading-tight sm:text-8xl">
        {template}
      </h2>
    </div>
  );
}

export function MessageScene({ message }: { message: Message }) {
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
}: {
  honoree: string;
  messages: Message[];
}) {
  const names = Array.from(new Set(messages.map((m) => m.author_name)));
  return (
    <div className="flex h-full justify-center overflow-hidden">
      <div className="anim-credits flex flex-col items-center gap-10 pt-[60vh] text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-accent">
            Starring
          </p>
          <p className="font-serif text-5xl italic">{honoree}</p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm uppercase tracking-[0.35em] text-accent">
            With love from
          </p>
          {names.map((name) => (
            <p key={name} className="font-serif text-3xl">
              {name}
            </p>
          ))}
        </div>
        <p className="text-sm uppercase tracking-[0.35em] opacity-70">
          Made with Memories
        </p>
      </div>
    </div>
  );
}
