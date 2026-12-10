"use client";

import { useT, type Locale } from "@/lib/i18n";

const OPTIONS: Locale[] = ["es", "en"];

// Sits on dark photo backdrops across the app, so it uses a frosted white style.
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { t, locale, setLocale } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t.language.label}
      className={`flex shrink-0 rounded-full bg-black/30 p-0.5 ring-1 ring-white/25 backdrop-blur-md ${className}`}
    >
      {OPTIONS.map((option) => {
        const isSelected = option === locale;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={t.language[option]}
            lang={option}
            onClick={() => setLocale(option)}
            className={`min-h-10 min-w-11 rounded-full px-2.5 text-[13px] font-bold tracking-wide transition-colors motion-reduce:transition-none ${
              isSelected
                ? "bg-white text-black"
                : "text-white/80 hover:text-white"
            }`}
          >
            {option.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
