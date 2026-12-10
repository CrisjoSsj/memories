"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import { FilmCard, type FilmRow } from "./HostFilmCard";

const RECENT_LIMIT = 4;

// Quiet shortcut back into rooms the host already started; hidden until there is one.
export function CreateRecentFilms() {
  const { t } = useT();
  const [films, setFilms] = useState<FilmRow[]>([]);

  useEffect(() => {
    let isActive = true;
    supabase()
      .from("rooms")
      .select("*, messages(count)")
      .order("created_at", { ascending: false })
      .limit(RECENT_LIMIT)
      .then(({ data, error }) => {
        if (isActive && !error && data) setFilms(data as FilmRow[]);
      });
    return () => {
      isActive = false;
    };
  }, []);

  if (films.length === 0) return null;

  return (
    <section aria-labelledby="recent-films" className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4 px-1">
        <h2 id="recent-films" className="font-serif text-3xl text-white">
          {t.create.recentTitle}
        </h2>
        <Link
          href="/films"
          className="flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-white/85 underline underline-offset-4 hover:text-white"
        >
          {t.create.seeAll}
        </Link>
      </div>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {films.map((film) => (
          <li key={film.id} className="w-64 shrink-0 snap-start lg:w-auto">
            <FilmCard film={film} />
          </li>
        ))}
      </ul>
    </section>
  );
}
