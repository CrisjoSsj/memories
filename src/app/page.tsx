"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CreateCoverPicker } from "@/components/CreateCoverPicker";
import { CreateOccasionPicker } from "@/components/CreateOccasionPicker";
import { CreatePhotoBackdrop } from "@/components/CreatePhotoBackdrop";
import { CreateFilmPreview } from "@/components/CreateFilmPreview";
import { CreateRecentFilms } from "@/components/CreateRecentFilms";
import { CreateStep } from "@/components/CreateStep";
import { HostAccountMenu } from "@/components/HostAccountMenu";
import { LandingPage } from "@/components/LandingPage";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useHostSession } from "@/lib/auth";
import { errorKeyOf, type ErrorKey } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { shrinkPhoto } from "@/lib/image";
import { createRoom } from "@/lib/rooms";
import { OCCASIONS, templateFor, type OccasionId } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import { MAX_HONOREE_LENGTH } from "@/lib/types";
import { BrandLockup } from "@/components/BrandMark";
import Link from "next/link";

const ALL_OCCASIONS = OCCASIONS.map((o) => o.id);

export default function CreateRoomPage() {
  const router = useRouter();
  const [occasion, setOccasion] = useState<OccasionId>("birthday");
  const [honoree, setHonoree] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => () => {
    if (coverUrl) URL.revokeObjectURL(coverUrl);
  }, [coverUrl]);
  const session = useHostSession();
  const template = templateFor(occasion);
  const { t } = useT();
  const copy = t.occasions[occasion];

  if (session.status !== "host") {
    return <LandingPage isLoadingSession={session.status === "loading"} />;
  }

  async function handleSubmit() {
    setIsCreating(true);
    setError(null);
    try {
      const shrunk = cover ? await shrinkPhoto(cover) : null;
      const room = await createRoom(honoree, occasion, shrunk);
      // Next keeps this screen's state alive across navigation, so clear it for the next film.
      setHonoree("");
      setCover(null);
      setIsCreating(false);
      router.push(`/h/${room.code}`);
    } catch (err) {
      setError(errorKeyOf(err));
      setIsCreating(false);
    }
  }

  return (
    <main
      style={themeStyle(template)}
      className="relative isolate flex min-h-dvh flex-1 flex-col text-white"
    >
      <CreatePhotoBackdrop active={occasion} occasions={ALL_OCCASIONS} customSrc={coverUrl} />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col sm:py-10 lg:max-w-6xl lg:px-8 lg:py-8">
        <div className="flex min-h-11 items-center justify-between gap-3 px-6 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pt-0 lg:px-0">
          <BrandLockup size={28} className="text-2xl text-white" />
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <HostAccountMenu email={session.email} />
          </div>
        </div>

        <div className="flex flex-1 flex-col lg:mt-10 lg:grid lg:flex-none lg:grid-cols-[auto_minmax(0,28rem)] lg:items-center lg:justify-center lg:gap-20">
          <div className="hidden lg:block">
            <CreateFilmPreview
              occasion={occasion}
              honoree={honoree}
              photo={coverUrl ?? template.photo}
            />
          </div>

          <div className="flex flex-1 flex-col">
            <div className="mt-auto px-6 pt-16 pb-8 sm:pt-10 lg:px-0 lg:pt-0">
              <h1
                key={occasion}
                className="anim-rise font-serif text-[44px] leading-[1.02] [text-wrap:balance] drop-shadow-sm lg:text-[56px]"
              >
                {copy.titleLine(honoree.trim() || "…")}
              </h1>
              <p className="mt-3 max-w-sm text-[17px] leading-snug text-white/85">
                {t.create.intro}
              </p>
              <ExampleLink label={t.create.exampleLong} />
            </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="sheet-rise flex flex-col gap-5 rounded-t-[28px] lg:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] bg-paper/92 px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:rounded-[28px] sm:pb-6"
        >

          <CreateOccasionPicker value={occasion} onChange={setOccasion} />

          <label className="flex flex-col gap-2">
            <span className="flex items-center text-sm font-semibold">
              <CreateStep n={2} />
              {t.create.whoFor}
            </span>
            <input
              required
              value={honoree}
              onChange={(e) => setHonoree(e.target.value)}
              maxLength={MAX_HONOREE_LENGTH}
              placeholder={
                occasion === "wedding"
                  ? t.create.placeholderCouple
                  : t.create.placeholderOne
              }
              autoComplete="off"
              className="min-h-13 rounded-2xl border border-ink/15 bg-white px-4 text-[17px] outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
            />
          </label>

          <CreateCoverPicker name={honoree} previewUrl={coverUrl} onPick={setCover} />

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-red-50 px-4 py-3 text-[15px] text-red-800"
            >
              {t.errors[error]}
            </p>
          )}

          <button
            type="submit"
            disabled={isCreating || !honoree.trim()}
            className="min-h-14 rounded-full bg-accent text-[19px] font-bold text-white shadow-[0_8px_24px_-8px_var(--accent)] transition active:scale-[0.98] disabled:opacity-45 motion-reduce:transition-none"
          >
            {isCreating ? t.create.submitting : t.create.submit}
          </button>
        </form>
          </div>
        </div>

        <div className="px-5 pt-10 pb-[calc(2rem+env(safe-area-inset-bottom))] lg:px-0 lg:pt-16">
          <CreateRecentFilms />
        </div>
      </div>
    </main>
  );
}

function ExampleLink({ label }: { label: string }) {
  return (
    <Link
      href="/p/sample"
      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-[15px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
        <path d="M4 2.5v11l9-5.5z" />
      </svg>
      {label}
    </Link>
  );
}
