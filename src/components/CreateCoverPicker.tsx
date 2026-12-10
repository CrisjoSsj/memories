"use client";

import { useT } from "@/lib/i18n";
import { CreateStep } from "./CreateStep";

type Props = {
  name: string;
  previewUrl: string | null;
  onPick: (file: File | null) => void;
};

// A compact row keeps the sheet short; the chosen photo shows full-screen behind it.
export function CreateCoverPicker({ name, previewUrl, onPick }: Props) {
  const { t } = useT();
  const who = name.trim() || t.create.coverWhoFallback;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink/15 bg-white px-3 py-2.5">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-ink/10">
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center truncate text-[15px] font-semibold">
          <CreateStep n={3} />
          {t.create.coverTitle(who)}
        </p>
        <p className="text-[13px] text-ink/60">
          {previewUrl ? t.create.coverHintSet : t.create.coverHintEmpty}
        </p>
      </div>
      {previewUrl ? (
        <button
          type="button"
          onClick={() => onPick(null)}
          className="min-h-11 rounded-full px-3 text-[15px] font-semibold text-accent"
        >
          {t.create.remove}
        </button>
      ) : (
        <label className="flex min-h-11 cursor-pointer items-center rounded-full bg-ink px-4 text-[15px] font-semibold text-paper has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent">
          {t.create.add}
          <input
            type="file"
            accept="image/*"
            aria-label={t.create.coverTitle(who)}
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}
