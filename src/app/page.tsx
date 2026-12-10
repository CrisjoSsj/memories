"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createRoom } from "@/lib/rooms";
import { OCCASIONS, templateFor, type OccasionId } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import { MAX_HONOREE_LENGTH } from "@/lib/types";

export default function CreateRoomPage() {
  const router = useRouter();
  const [occasion, setOccasion] = useState<OccasionId>("birthday");
  const [honoree, setHonoree] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const template = templateFor(occasion);

  async function handleSubmit() {
    setIsCreating(true);
    setError(null);
    try {
      const room = await createRoom(honoree, occasion);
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
      className="flex-1 bg-paper text-ink transition-colors duration-500"
    >
      <div className="mx-auto flex max-w-xl flex-col gap-10 px-5 py-12 sm:py-20">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium tracking-wide text-accent">
            Memories
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] sm:text-6xl">
            One film from everyone who loves them.
          </h1>
          <p className="text-lg opacity-80">
            Share one link. Everyone leaves a message and a photo. When you
            close the room, it premieres as a film.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">
              What are we celebrating?
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {OCCASIONS.map((option) => {
                const isSelected = option.id === occasion;
                return (
                  <label
                    key={option.id}
                    className={`flex min-h-12 cursor-pointer items-center justify-center rounded-full border-2 px-3 text-base font-medium transition ${
                      isSelected
                        ? "border-accent bg-accent text-white"
                        : "border-ink/15 hover:border-ink/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="occasion"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => setOccasion(option.id)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Who is it for?</span>
            <input
              required
              value={honoree}
              onChange={(e) => setHonoree(e.target.value)}
              maxLength={MAX_HONOREE_LENGTH}
              placeholder={occasion === "wedding" ? "Ana & Luis" : "Ana"}
              className="min-h-12 rounded-xl border-2 border-ink/15 bg-white/70 px-4 text-lg outline-none focus:border-accent"
            />
          </label>

          <div
            className="rounded-2xl px-5 py-6 text-center"
            style={{
              background: template.colors.film,
              color: template.colors.glow,
            }}
            aria-hidden="true"
          >
            <p className="font-serif text-3xl italic">
              {template.titleLine(honoree.trim() || "…")}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-red-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isCreating || !honoree.trim()}
            className="min-h-14 rounded-full bg-ink text-lg font-semibold text-paper shadow-lg transition hover:opacity-90 disabled:opacity-40"
          >
            {isCreating ? "Opening your room…" : "Open the room"}
          </button>
        </form>
      </div>
    </main>
  );
}
