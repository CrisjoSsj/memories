"use client";

import { useT } from "@/lib/i18n";

type Props = {
  honoree: string;
  onSendAnother: () => void;
};

export function GuestSuccess({ honoree, onSendAnother }: Props) {
  const { t } = useT();
  return (
    <div className="sheet-rise flex flex-col items-center gap-4 rounded-t-[28px] bg-paper/92 px-6 pt-10 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:rounded-[28px] sm:pb-8">
      <svg
        aria-hidden="true"
        viewBox="0 0 52 52"
        className="check-pop h-20 w-20 text-accent"
      >
        <circle cx="26" cy="26" r="24" fill="currentColor" opacity="0.12" />
        <path
          className="check-draw"
          d="M15 27l7 7 15-16"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h2 className="font-serif text-[40px] leading-tight">
        {t.guest.successTitle}
      </h2>
      <p className="text-[17px] text-ink/75">
        {t.guest.successBody(honoree)}
      </p>
      <button
        onClick={onSendAnother}
        className="mt-2 min-h-12 w-full rounded-full border border-ink/20 text-[17px] font-semibold transition active:scale-[0.98] motion-reduce:transition-none"
      >
        {t.guest.another}
      </button>
    </div>
  );
}
