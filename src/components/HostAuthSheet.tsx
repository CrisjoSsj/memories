"use client";

import { useState } from "react";
import { MIN_PASSWORD_LENGTH, signIn, signUp } from "@/lib/auth";

type Mode = "signup" | "signin";

const MODES: { id: Mode; label: string }[] = [
  { id: "signup", label: "Create account" },
  { id: "signin", label: "Sign in" },
];

export function HostAuthSheet() {
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSignUp = mode === "signup";

  async function handleSubmit() {
    setIsWorking(true);
    setError(null);
    try {
      await (isSignUp ? signUp(email, password) : signIn(email, password));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
      setIsWorking(false);
    }
  }

  const fieldClass =
    "min-h-13 w-full rounded-2xl border border-ink/15 bg-white px-4 text-[17px] outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
      className="sheet-rise flex flex-col gap-5 rounded-t-[28px] bg-paper/92 px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:rounded-[28px] sm:pb-6"
    >
      <div>
        <p className="text-[17px] font-semibold">Host your film</p>
        <p className="mt-1 text-[15px] text-ink/70">
          Guests don&apos;t need an account. You only need one to manage your
          rooms.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Account"
        className="relative grid grid-cols-2 rounded-full bg-ink/8 p-1"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-full bg-white shadow-md transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${isSignUp ? 0 : 100}%)` }}
        />
        {MODES.map((option) => {
          const isSelected = option.id === mode;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setMode(option.id);
                setError(null);
              }}
              className={`relative z-10 min-h-11 rounded-full text-[15px] transition-colors ${
                isSelected ? "font-semibold text-ink" : "text-ink/65"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          className={fieldClass}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Password</span>
        <div className="relative">
          <input
            type={isPasswordVisible ? "text" : "password"}
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            aria-describedby="password-hint"
            className={`${fieldClass} pr-20`}
          />
          <button
            type="button"
            onClick={() => setIsPasswordVisible((v) => !v)}
            aria-pressed={isPasswordVisible}
            className="absolute inset-y-1 right-1 min-w-16 rounded-xl px-3 text-[15px] font-semibold text-accent"
          >
            {isPasswordVisible ? "Hide" : "Show"}
          </button>
        </div>
        <span id="password-hint" className="text-[13px] text-ink/60">
          At least {MIN_PASSWORD_LENGTH} characters.
        </span>
      </label>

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
        disabled={
          isWorking || !email.trim() || password.length < MIN_PASSWORD_LENGTH
        }
        className="min-h-14 rounded-full bg-accent text-[19px] font-bold text-white shadow-[0_8px_24px_-8px_var(--accent)] transition active:scale-[0.98] disabled:opacity-45 motion-reduce:transition-none"
      >
        {isWorking ? "One moment…" : isSignUp ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
