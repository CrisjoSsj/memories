"use client";

import { useT } from "@/lib/i18n";
import type { OccasionId } from "@/lib/templates";

type Props = {
  occasion: OccasionId;
  honoree: string;
  photo: string;
};

// A phone-sized replica of the premiere poster, so the host sees the gift while making it.
export function CreateFilmPreview({ occasion, honoree, photo }: Props) {
  const { t } = useT();
  const copy = t.occasions[occasion];
  const who = honoree.trim() || t.create.previewFallback;

  return (
    <figure className="flex flex-col items-center gap-4">
      <div
        aria-hidden="true"
        className="relative aspect-[9/19] w-[300px] overflow-hidden rounded-[36px] bg-film shadow-[0_40px_80px_-24px_rgba(0,0,0,0.8)] ring-1 ring-white/15 xl:w-[320px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local or remote preview source */}
        <img
          key={photo}
          src={photo}
          alt=""
          className="anim-kenburns absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.9)]" />
        <div className="absolute inset-0 bg-linear-to-b from-black/30 via-black/20 to-black/85" />
        <div className="absolute inset-x-0 top-0 h-7 bg-black" />
        <div className="absolute inset-x-0 bottom-0 h-7 bg-black" />
        <div className="absolute inset-x-0 bottom-12 flex flex-col items-center gap-2 px-5 text-center text-glow">
          <p className="font-serif text-[30px] leading-[1.05] [text-wrap:balance]">
            {t.premiere.filmFor(who)}
          </p>
          <p className="font-serif text-lg italic text-accent brightness-150">
            {copy.dedication}
          </p>
          <span className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black">
            <svg viewBox="0 0 16 16" className="size-3 fill-current">
              <path d="M4 2.5v11l9-5.5z" />
            </svg>
            {t.create.previewPlay}
          </span>
        </div>
      </div>
      <figcaption className="text-[15px] text-white/75">
        {t.create.previewCaption(who)}
      </figcaption>
    </figure>
  );
}
