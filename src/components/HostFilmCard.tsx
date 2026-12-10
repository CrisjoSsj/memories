"use client";

import Link from "next/link";
import { roomBackdrop } from "@/lib/backdrop";
import { useT, type Locale } from "@/lib/i18n";
import type { Room } from "@/lib/types";

export type FilmRow = Room & { messages: { count: number }[] };

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function relativeTime(iso: string, locale: Locale): string {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const elapsed = Date.now() - new Date(iso).getTime();
  if (elapsed < MINUTE_MS) return format.format(0, "second");
  if (elapsed < HOUR_MS) return format.format(-Math.floor(elapsed / MINUTE_MS), "minute");
  if (elapsed < DAY_MS) return format.format(-Math.floor(elapsed / HOUR_MS), "hour");
  return format.format(-Math.floor(elapsed / DAY_MS), "day");
}

export function FilmCard({ film }: { film: FilmRow }) {
  const { t, locale } = useT();
  const count = film.messages[0]?.count ?? 0;
  const isPremiered = film.status === "closed";
  const href = isPremiered ? `/p/${film.code}` : `/h/${film.code}`;

  return (
    <Link
      href={href}
      className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-[28px] bg-black shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- remote Supabase cover or static occasion photo */}
      <img
        src={roomBackdrop(film)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/5" />

      <span
        className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[13px] font-semibold backdrop-blur-md ${
          isPremiered
            ? "bg-white/90 text-film"
            : "bg-black/40 text-white ring-1 ring-white/30"
        }`}
      >
        {isPremiered ? t.films.premiered : t.films.collecting}
      </span>

      <div className="relative flex flex-col gap-1 p-5">
        <p className="text-[13px] font-medium text-white/75">
          {t.occasions[film.occasion].label} · {relativeTime(film.created_at, locale)}
        </p>
        <p className="font-serif text-3xl leading-tight">{film.honoree}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[15px] text-white/85 tabular-nums">
            {t.films.messages(count)}
          </p>
          <span className="flex min-h-11 items-center rounded-full bg-white px-4 text-[15px] font-bold text-film">
            {isPremiered ? t.films.watch : t.films.openRoom}
          </span>
        </div>
      </div>
    </Link>
  );
}
