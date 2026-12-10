"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { useT } from "@/lib/i18n";

const COPIED_RESET_MS = 2000;

export function HostShare({
  shareUrl,
  honoree,
  qrColor,
}: {
  shareUrl: string;
  honoree: string;
  qrColor: string;
}) {
  const [hasCopied, setHasCopied] = useState(false);
  const { t } = useT();
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setHasCopied(true);
      window.setTimeout(() => setHasCopied(false), COPIED_RESET_MS);
    } catch {
      setHasCopied(false);
    }
  }

  async function handleShare() {
    try {
      await navigator.share({
        title: t.share.inviteTitle(honoree),
        text: t.share.inviteText(honoree),
        url: shareUrl,
      });
    } catch {
      // The person closed the share sheet; nothing to recover.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
        <div className="shrink-0 rounded-2xl bg-white p-1">
          <QRCodeSVG value={shareUrl} size={132} fgColor={qrColor} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-base font-semibold">{t.share.scan}</p>
          <p className="text-sm leading-snug opacity-70">
            {t.share.scanBody}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="share-link" className="text-sm font-semibold">
          {t.share.linkLabel}
        </label>
        <input
          id="share-link"
          readOnly
          value={shareUrl}
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-12 truncate rounded-2xl border border-ink/10 bg-white px-4 text-base"
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopy}
            className="min-h-12 rounded-2xl border border-ink/15 bg-white font-semibold transition active:scale-[0.98]"
          >
            {hasCopied ? t.share.copied : t.share.copy}
          </button>
          <button
            onClick={canShare ? handleShare : handleCopy}
            className="min-h-12 rounded-2xl bg-ink font-semibold text-paper transition active:scale-[0.98]"
          >
            {t.share.share}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {hasCopied ? t.share.linkCopied : ""}
        </p>
      </div>
    </div>
  );
}
