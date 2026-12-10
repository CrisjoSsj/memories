"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n";

const COPIED_RESET_MS = 2000;

// Lets the host hand the finished film to the honoree as a link.
export function PremiereShareButton({
  path,
  honoree,
}: {
  path: string;
  honoree: string;
}) {
  const [hasCopied, setHasCopied] = useState(false);
  const { t } = useT();

  async function handleShare() {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: t.premiere.filmFor(honoree), url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setHasCopied(true);
      window.setTimeout(() => setHasCopied(false), COPIED_RESET_MS);
    } catch {
      window.prompt(t.share.copyPrompt, url);
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-glow/15 px-6 font-semibold text-white backdrop-blur transition hover:bg-glow/25"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3v12M7 8l5-5 5 5" />
        <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </svg>
      <span aria-live="polite">
        {hasCopied ? t.share.linkCopied : t.share.shareFilm}
      </span>
    </button>
  );
}
