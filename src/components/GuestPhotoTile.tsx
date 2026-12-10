"use client";

import { useT } from "@/lib/i18n";

type Props = {
  previewUrl: string | null;
  onPick: (file: File | null) => void;
};

export function GuestPhotoTile({ previewUrl, onPick }: Props) {
  const { t } = useT();
  if (previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
        <img
          src={previewUrl}
          alt={t.guest.photoAlt}
          className="aspect-[4/3] w-full object-cover"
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
    <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-white/60 text-center transition hover:border-accent has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-8 w-8 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
      <span className="text-[16px] font-semibold">{t.guest.addPhoto}</span>
      <span className="text-sm text-ink/60">
        {t.guest.photoHint}
      </span>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        className="sr-only"
      />
    </label>
  );
}
