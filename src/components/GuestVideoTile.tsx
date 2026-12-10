"use client";

import { useT } from "@/lib/i18n";

type Props = {
  previewUrl: string | null;
  onPick: (file: File | null) => void;
};

export function GuestVideoTile({ previewUrl, onPick }: Props) {
  const { t } = useT();
  if (previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-black">
        <video
          src={previewUrl}
          muted
          playsInline
          controls
          aria-label={t.guest.videoAlt}
          className="aspect-[3/4] max-h-[50vh] w-full object-cover"
        />
        <button
          type="button"
          onClick={() => onPick(null)}
          className="absolute top-2 right-2 min-h-11 rounded-full bg-black/60 px-4 text-[15px] font-semibold text-white backdrop-blur"
        >
          {t.guest.remove}
        </button>
      </div>
    );
  }

  return (
    <label className="flex min-h-28 cursor-pointer items-center gap-4 rounded-2xl bg-accent px-5 py-4 text-white shadow-[0_10px_28px_-10px_var(--accent)] transition active:scale-[0.99] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent motion-reduce:transition-none">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="6" width="13" height="12" rx="2.5" />
          <path d="m16 10.5 5-3v9l-5-3z" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="text-[18px] font-bold">{t.guest.record}</span>
        <span className="text-[15px] text-white/85">
          {t.guest.recordHint}
        </span>
      </span>
      <input
        type="file"
        accept="video/*"
        capture="user"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        className="sr-only"
      />
    </label>
  );
}
