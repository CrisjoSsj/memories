"use client";

import Link from "next/link";
import { BrandLockup } from "@/components/BrandMark";
import { HostAuthSheet } from "@/components/HostAuthSheet";
import { LandingCarousel } from "@/components/LandingCarousel";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { useT } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";

export function LandingPage({
  isLoadingSession,
}: {
  isLoadingSession: boolean;
}) {
  const { t } = useT();
  const copy = t.landing;

  function scrollToStart() {
    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document
      .getElementById("start")
      ?.scrollIntoView({ behavior: isReduced ? "auto" : "smooth" });
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#14110D] text-[#F3E3C3]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <BrandLockup size={28} className="text-2xl text-[#F3E3C3]" />
        <LanguageSwitch />
      </header>

      <section className="mx-auto flex w-full max-w-5xl flex-col items-start gap-5 px-5 pt-12 pb-10 sm:items-center sm:pt-20 sm:text-center">
        <h1 className="anim-rise max-w-3xl font-serif text-[46px] leading-[1.02] [text-wrap:balance] sm:text-7xl">
          {copy.headline}
        </h1>
        <p className="max-w-xl text-[17px] leading-snug text-[#F3E3C3]/75 sm:text-lg">
          {copy.subcopy}
        </p>
        <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={scrollToStart}
            className="min-h-14 rounded-full bg-[#D9472B] px-8 text-[18px] font-bold text-white shadow-[0_10px_30px_-10px_#D9472B] transition active:scale-[0.98] motion-reduce:transition-none"
          >
            {copy.cta}
          </button>
          <Link
            href="/p/sample"
            className="flex min-h-14 items-center justify-center gap-2 rounded-full px-7 text-[17px] font-semibold ring-1 ring-[#F3E3C3]/30 transition hover:bg-white/5"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-3.5 fill-current"
            >
              <path d="M4 2.5v11l9-5.5z" />
            </svg>
            {copy.example}
          </Link>
        </div>
      </section>

      <LandingCarousel label={copy.carouselLabel} />

      <section className="mx-auto w-full max-w-5xl px-5 pt-16 pb-6">
        <h2 className="font-serif text-4xl">{copy.howTitle}</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {copy.steps.map((step, i) => (
            <li key={step.title} className="flex gap-4 sm:flex-col">
              <span
                aria-hidden="true"
                className="font-serif text-5xl leading-none text-[#D9472B] italic"
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-[19px] font-semibold text-white">
                  {step.title}
                </h3>
                <p className="text-[16px] leading-snug text-[#F3E3C3]/70">
                  {step.body}
                </p>
                <p className="mt-1 w-fit rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-[13px] text-[#F3E3C3]/80 ring-1 ring-white/10">
                  {step.hint}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="start"
        className="mx-auto flex w-full max-w-md scroll-mt-6 flex-col gap-4 px-5 pt-14 pb-12"
      >
        <div>
          <h2 className="font-serif text-4xl">{copy.startTitle}</h2>
          <p className="mt-2 text-[16px] text-[#F3E3C3]/70">{copy.startBody}</p>
        </div>
        <div className="landing-auth" style={themeStyle(TEMPLATES.birthday)}>
          {isLoadingSession ? (
            <div aria-busy="true" className="h-64 rounded-[28px] bg-white/10" />
          ) : (
            <HostAuthSheet />
          )}
        </div>
      </section>

      <footer className="mx-auto mt-auto flex w-full max-w-5xl flex-col gap-1 px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[13px] text-[#F3E3C3]/50 sm:flex-row sm:justify-between">
        <span>{copy.madeIn}</span>
        <span>{copy.credits}</span>
      </footer>
    </main>
  );
}
