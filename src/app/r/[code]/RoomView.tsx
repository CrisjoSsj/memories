"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Centered } from "@/components/Centered";
import { CreatePhotoBackdrop } from "@/components/CreatePhotoBackdrop";
import { roomCoverUrl } from "@/lib/backdrop";
import { GuestPhotoTile } from "@/components/GuestPhotoTile";
import { GuestSuccess } from "@/components/GuestSuccess";
import { GuestVideoTile } from "@/components/GuestVideoTile";
import { shrinkPhoto } from "@/lib/image";
import { postMessage } from "@/lib/rooms";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import { MAX_BODY_LENGTH, MAX_NAME_LENGTH } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";

const NAME_STORAGE_KEY = "memories:author-name";
// Supabase free plan caps a single upload at 50 MB.
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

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
  const [video, setVideo] = useState<File | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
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
  const videoUrl = useMemo(
    () => (video ? URL.createObjectURL(video) : null),
    [video],
  );
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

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

  function pickPhoto(file: File | null) {
    setPhoto(file);
  }

  function pickVideo(file: File | null) {
    if (file && file.size > MAX_VIDEO_BYTES) {
      setError("That video is over 50 MB. Record a shorter clip (about 30 seconds).");
      return;
    }
    setError(null);
    setVideo(file);
  }

  async function handleSubmit() {
    setIsSending(true);
    setError(null);
    try {
      const shrunk = photo ? await shrinkPhoto(photo) : null;
      await postMessage({ roomId: room.id, authorName, body, photo: shrunk, video });
      saveName(authorName.trim());
      setHasSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
      setIsConfirming(false);
    } finally {
      setIsSending(false);
    }
  }

  function handleSendAnother() {
    setBody("");
    setPhoto(null);
    setVideo(null);
    setIsConfirming(false);
    setError(null);
    setHasSent(false);
  }

  const remaining = MAX_BODY_LENGTH - body.length;
  const canSend = authorName.trim() !== "" && body.trim() !== "" && !isSending;

  return (
    <main
      style={themeStyle(template)}
      className="relative isolate flex min-h-dvh flex-1 flex-col text-white"
    >
      <CreatePhotoBackdrop active={room.occasion} customSrc={roomCoverUrl(room)} />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col sm:justify-center sm:py-10">
        <header className="flex flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8">
          <p className="text-[15px] font-medium text-white/80">
            {template.label} for {room.honoree}
          </p>
          <h1 className="anim-rise mt-24 font-serif text-[42px] leading-[1.04] [text-wrap:balance] drop-shadow-sm sm:mt-10">
            {hasSent ? template.titleLine(room.honoree) : template.prompt(room.honoree)}
          </h1>
          {!hasSent && (
            <p className="mt-3 text-[17px] leading-snug text-white/85">
              Your words go into a film that premieres when the host closes the room.
            </p>
          )}
        </header>

        {hasSent ? (
          <GuestSuccess honoree={room.honoree} onSendAnother={handleSendAnother} />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isConfirming) void handleSubmit();
              else setIsConfirming(true);
            }}
            className="sheet-rise flex flex-col gap-5 rounded-t-[28px] bg-paper/92 px-5 pt-6 text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:rounded-[28px]"
          >
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Your name</span>
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="given-name"
                className="min-h-13 rounded-2xl border border-ink/15 bg-white px-4 text-[17px] outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Your video</span>
              <GuestVideoTile previewUrl={videoUrl} onPick={pickVideo} />
            </div>

            <label className="flex flex-col gap-2">
              <span className="flex items-baseline justify-between text-sm font-semibold">
                A short note to go with it
                <span
                  className={`font-normal tabular-nums ${remaining < 20 ? "text-accent" : "text-ink/55"}`}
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
                rows={4}
                placeholder="A memory, a wish, an inside joke…"
                className="rounded-2xl border border-ink/15 bg-white px-4 py-3 text-[17px] leading-relaxed outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Add a photo too (optional)</span>
              <GuestPhotoTile previewUrl={previewUrl} onPick={pickPhoto} />
            </div>

            {error && (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[15px] text-red-800">
                {error}
              </p>
            )}

            <div className="sticky bottom-0 -mx-5 bg-paper/95 px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:rounded-b-[28px]">
              {isConfirming && (
                <p className="mb-3 text-center text-[17px] font-semibold" aria-live="polite">
                  Send to {room.honoree}&apos;s film?
                  <span className="mt-1 block text-[15px] font-normal opacity-70">
                    {attachmentSummary(photo !== null, video !== null)}
                  </span>
                </p>
              )}
              <div className="flex gap-2">
                {isConfirming && !isSending && (
                  <button
                    type="button"
                    onClick={() => setIsConfirming(false)}
                    className="min-h-14 rounded-full border-2 border-ink/20 px-6 text-[17px] font-semibold"
                  >
                    Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!canSend}
                  className="min-h-14 flex-1 rounded-full bg-accent text-[19px] font-bold text-white shadow-[0_8px_24px_-8px_var(--accent)] transition active:scale-[0.98] disabled:opacity-45 motion-reduce:transition-none"
                >
                  {isSending
                    ? video
                      ? "Uploading your video…"
                      : "Sending…"
                    : isConfirming
                      ? "Send"
                      : "Review and send"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

function attachmentSummary(hasPhoto: boolean, hasVideo: boolean): string {
  if (hasPhoto && hasVideo) return "Your note, a photo and a video";
  if (hasVideo) return "Your note and a video";
  if (hasPhoto) return "Your note and a photo";
  return "Your note";
}
