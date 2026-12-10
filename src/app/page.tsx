"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CreateCoverPicker } from "@/components/CreateCoverPicker";
import { CreateOccasionPicker } from "@/components/CreateOccasionPicker";
import { CreatePhotoBackdrop } from "@/components/CreatePhotoBackdrop";
import { HostAccountMenu } from "@/components/HostAccountMenu";
import { HostAuthSheet } from "@/components/HostAuthSheet";
import { useHostSession } from "@/lib/auth";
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
  const [error, setError] = useState<string | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => () => {
    if (coverUrl) URL.revokeObjectURL(coverUrl);
  }, [coverUrl]);
  const session = useHostSession();
  const template = templateFor(occasion);

  async function handleSubmit() {
    setIsCreating(true);
    setError(null);
    try {
      const shrunk = cover ? await shrinkPhoto(cover) : null;
      const room = await createRoom(honoree, occasion, shrunk);
      router.push(`/h/${room.code}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
      setIsCreating(false);
    }
  }

  return (
    <main
      style={themeStyle(template)}
      className="relative isolate flex min-h-dvh flex-1 flex-col text-white"
    >
      <CreatePhotoBackdrop active={occasion} occasions={ALL_OCCASIONS} customSrc={coverUrl} />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col sm:justify-center sm:py-10">
        <header className="flex flex-1 flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 sm:flex-none">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <BrandLockup size={28} className="text-2xl text-white" />
            {session.status === "host" ? (
              <HostAccountMenu email={session.email} />
            ) : (
              <ExampleLink />
            )}
          </div>
          <div className="mt-auto pt-16 sm:pt-10">
            <h1
              key={occasion}
              className="anim-rise font-serif text-[44px] leading-[1.02] [text-wrap:balance] drop-shadow-sm"
            >
              {template.titleLine(honoree.trim() || "…")}
            </h1>
            <p className="mt-3 max-w-sm text-[17px] leading-snug text-white/85">
              One film from everyone who loves them. Share a link, everyone adds
              a message and a photo, and it premieres when you close the room.
            </p>
            {session.status === "host" && (
              <Link
                href="/p/sample"
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-white/90 underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                Watch an example film
              </Link>
            )}
          </div>
        </header>

        {session.status === "loading" && (
          <div
            aria-busy="true"
            className="h-64 rounded-t-[28px] bg-paper/70 backdrop-blur-xl sm:rounded-[28px]"
          />
        )}
        {session.status === "guest" && <HostAuthSheet />}
        {session.status === "host" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="sheet-rise flex flex-col gap-5 rounded-t-[28px] bg-paper/92 px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:rounded-[28px] sm:pb-6"
        >

          <CreateOccasionPicker value={occasion} onChange={setOccasion} />

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Who is it for?</span>
            <input
              required
              value={honoree}
              onChange={(e) => setHonoree(e.target.value)}
              maxLength={MAX_HONOREE_LENGTH}
              placeholder={occasion === "wedding" ? "Ana & Luis" : "Ana"}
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
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isCreating || !honoree.trim()}
            className="min-h-14 rounded-full bg-accent text-[19px] font-bold text-white shadow-[0_8px_24px_-8px_var(--accent)] transition active:scale-[0.98] disabled:opacity-45 motion-reduce:transition-none"
          >
            {isCreating ? "Opening your room…" : "Open the room"}
          </button>
        </form>
        )}
      </div>
    </main>
  );
}

function ExampleLink() {
  return (
    <Link
      href="/p/sample"
      className="flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-[15px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
        <path d="M4 2.5v11l9-5.5z" />
      </svg>
      Watch an example
    </Link>
  );
}
