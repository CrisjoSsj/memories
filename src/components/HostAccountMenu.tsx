"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/lib/auth";
import { useT } from "@/lib/i18n";

type Props = { email: string };

export function HostAccountMenu({ email }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);
  const menuId = useId();
  const { t } = useT();
  const initial = email.trim().charAt(0).toUpperCase() || "?";

  useEffect(() => {
    if (!isOpen) return;
    firstItemRef.current?.focus();

    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    setIsOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={t.account.button(email)}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-11 items-center justify-center rounded-full bg-accent text-lg font-bold text-white shadow-[0_6px_20px_-6px_rgba(0,0,0,0.6)] ring-2 ring-white/70 transition active:scale-95 motion-reduce:transition-none"
      >
        {initial}
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label={t.account.menu}
          className="anim-rise absolute right-0 top-[calc(100%+10px)] z-20 w-72 overflow-hidden rounded-3xl bg-paper/95 text-ink shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)] ring-1 ring-black/5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-white"
            >
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] text-ink/60">{t.account.signedInAs}</p>
              <p className="truncate text-[15px] font-semibold">{email}</p>
            </div>
          </div>
          <div className="flex flex-col p-2">
            <Link
              ref={firstItemRef}
              role="menuitem"
              href="/films"
              className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[16px] font-semibold outline-none hover:bg-ink/5 focus-visible:bg-ink/5"
            >
              <FilmIcon />
              {t.account.myFilms}
            </Link>
            <button
              role="menuitem"
              type="button"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
              className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-[16px] font-semibold text-accent outline-none hover:bg-ink/5 focus-visible:bg-ink/5 disabled:opacity-50"
            >
              <ExitIcon />
              {isSigningOut ? t.account.signingOut : t.account.signOut}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilmIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 fill-none stroke-current"
      strokeWidth={2}
    >
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10 9.5v5l4.5-2.5z" className="fill-current" stroke="none" />
    </svg>
  );
}

function ExitIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 fill-none stroke-current"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 16l-4-4 4-4M6 12h10" />
    </svg>
  );
}
