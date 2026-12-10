"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/BrandMark";
import { HostAccountMenu } from "@/components/HostAccountMenu";
import { HostAuthSheet } from "@/components/HostAuthSheet";
import { FilmCard, type FilmRow } from "@/components/HostFilmCard";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useHostSession } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";

type FilmsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; films: FilmRow[] };

const SKELETON_CARDS = 3;

export default function FilmsPage() {
  const session = useHostSession();
  const [state, setState] = useState<FilmsState>({ status: "loading" });
  const isHost = session.status === "host";
  const { t } = useT();

  useEffect(() => {
    if (!isHost) return;
    let isActive = true;
    // RLS only returns rooms the signed-in host owns.
    supabase()
      .from("rooms")
      .select("*, messages(count)")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!isActive) return;
        setState(
          error
            ? { status: "error" }
            : { status: "ready", films: data as FilmRow[] },
        );
      });
    return () => {
      isActive = false;
    };
  }, [isHost]);

  return (
    <main className="min-h-dvh flex-1 bg-film text-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Link href="/" aria-label={t.create.home} className="rounded-full">
            <BrandLockup size={28} className="text-2xl text-white" />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            {session.status === "host" && (
              <HostAccountMenu email={session.email} />
            )}
          </div>
        </div>

        {session.status === "loading" && <SkeletonList />}

        {session.status === "guest" && (
          <div className="mx-auto flex w-full max-w-md flex-col gap-4">
            <h1 className="font-serif text-4xl">{t.films.signInTitle}</h1>
            <div className="text-ink">
              <HostAuthSheet />
            </div>
          </div>
        )}

        {isHost && (
          <>
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-5xl leading-none">{t.films.title}</h1>
                <p className="mt-2 text-[17px] text-white/70">
                  {t.films.subtitle}
                </p>
              </div>
              <Link
                href="/"
                className="flex min-h-12 items-center gap-2 rounded-full bg-[#D9472B] px-6 text-[17px] font-bold text-white shadow-[0_10px_30px_-10px_#D9472B] transition active:scale-[0.98] motion-reduce:transition-none"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  +
                </span>
                {t.films.newFilm}
              </Link>
            </header>

            {state.status === "loading" && <SkeletonList />}
            {state.status === "error" && (
              <p
                role="alert"
                className="rounded-2xl bg-white/10 px-5 py-4 text-[16px]"
              >
                {t.films.loadError}
              </p>
            )}
            {state.status === "ready" && state.films.length === 0 && (
              <EmptyState />
            )}
            {state.status === "ready" && state.films.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2">
                {state.films.map((film) => (
                  <li key={film.id}>
                    <FilmCard film={film} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function SkeletonList() {
  const { t } = useT();
  return (
    <ul
      aria-busy="true"
      aria-label={t.films.loading}
      className="grid gap-4 sm:grid-cols-2"
    >
      {Array.from({ length: SKELETON_CARDS }, (_, i) => (
        <li
          key={i}
          className="h-64 animate-pulse rounded-[28px] bg-white/10 motion-reduce:animate-none"
        />
      ))}
    </ul>
  );
}

function EmptyState() {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center gap-4 rounded-[28px] border border-dashed border-white/20 px-6 py-14 text-center">
      <p className="font-serif text-3xl">{t.films.emptyTitle}</p>
      <p className="max-w-xs text-[16px] text-white/70">
        {t.films.emptyBody}
      </p>
      <Link
        href="/"
        className="flex min-h-12 items-center rounded-full bg-white px-6 text-[17px] font-bold text-film"
      >
        {t.films.start}
      </Link>
    </div>
  );
}
