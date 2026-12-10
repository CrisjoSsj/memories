"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Centered } from "@/components/Centered";
import { shrinkPhoto } from "@/lib/image";
import { postMessage } from "@/lib/rooms";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import { MAX_BODY_LENGTH, MAX_NAME_LENGTH } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";

const NAME_STORAGE_KEY = "memories:author-name";

function readSavedName(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(NAME_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveName(name: string) {
  try {
    window.localStorage.setItem(NAME_STORAGE_KEY, name);
  } catch {
    // Remembering the name is a convenience; private mode may block storage.
  }
}

export default function GuestPage() {
  const { code } = useParams<{ code: string }>();
  const [state] = useRoom(code);
  const [authorName, setAuthorName] = useState(readSavedName);
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [hasSent, setHasSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useMemo(
    () => (photo ? URL.createObjectURL(photo) : null),
    [photo],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (state.status === "loading") return <Centered title="Opening the room…" />;
  if (state.status === "error") {
    return <Centered title="Connection trouble">{state.message}</Centered>;
  }
  if (state.status === "missing")
    return <Centered title="This room doesn't exist" />;

  const room = state.room;
  const template = templateFor(room.occasion);

  if (room.status === "closed") {
    return (
      <Centered title="This film has premiered">
        <Link
          href={`/p/${room.code}`}
          className="flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-paper"
        >
          Watch the premiere
        </Link>
      </Centered>
    );
  }

  async function handleSubmit() {
    setIsSending(true);
    setError(null);
    try {
      const shrunk = photo ? await shrinkPhoto(photo) : null;
      await postMessage({ roomId: room.id, authorName, body, photo: shrunk });
      saveName(authorName.trim());
      setHasSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleSendAnother() {
    setBody("");
    setPhoto(null);
    setError(null);
    setHasSent(false);
  }

  if (hasSent) {
    return (
      <main
        style={themeStyle(template)}
        className="flex flex-1 bg-film text-glow"
      >
        <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-6 px-5 py-16 text-center">
          <p className="anim-fade text-sm font-medium tracking-wide text-accent">
            Message received
          </p>
          <h1 className="anim-rise font-serif text-5xl leading-tight">
            You&apos;re in the film.
          </h1>
          <p className="anim-fade text-lg opacity-80">
            {room.honoree} will see it at the premiere.
          </p>
          <button
            onClick={handleSendAnother}
            className="min-h-12 rounded-full border-2 border-glow/40 px-6 font-semibold"
          >
            Send another
          </button>
        </div>
      </main>
    );
  }

  const remaining = MAX_BODY_LENGTH - body.length;
  const canSend = authorName.trim() !== "" && body.trim() !== "" && !isSending;

  return (
    <main style={themeStyle(template)} className="flex-1 bg-paper text-ink">
      <div className="mx-auto flex max-w-md flex-col gap-8 px-5 py-10">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-accent">{template.label}</p>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
            {template.prompt(room.honoree)}
          </h1>
          <p className="opacity-80">
            Your words go into a film that premieres when the room closes.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="flex flex-col gap-5"
        >
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Your name</span>
            <input
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="given-name"
              className="min-h-12 rounded-xl border-2 border-ink/15 bg-white/70 px-4 text-lg outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="flex items-baseline justify-between text-sm font-semibold">
              Your message
              <span
                className={`font-normal tabular-nums ${remaining < 20 ? "text-accent" : "opacity-60"}`}
                aria-live="polite"
              >
                {remaining} left
              </span>
            </span>
            <textarea
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={MAX_BODY_LENGTH}
              rows={5}
              className="rounded-xl border-2 border-ink/15 bg-white/70 px-4 py-3 text-lg outline-none focus:border-accent"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">
              A photo <span className="font-normal opacity-60">(optional)</span>
            </span>
            {previewUrl ? (
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img
                  src={previewUrl}
                  alt="Selected photo preview"
                  className="h-24 w-24 rounded-xl object-cover shadow"
                />
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="min-h-12 rounded-full px-4 underline"
                >
                  Remove photo
                </button>
              </div>
            ) : (
              <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-ink/25 px-4 font-medium hover:border-accent">
                Add a photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>
            )}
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
            disabled={!canSend}
            className="min-h-14 rounded-full bg-ink text-lg font-semibold text-paper shadow-lg transition hover:opacity-90 disabled:opacity-40"
          >
            {isSending ? "Sending…" : "Send my message"}
          </button>
        </form>
      </div>
    </main>
  );
}
