"use client";

import { useEffect } from "react";
import { useT } from "@/lib/i18n";

type Props = {
  sceneMs: number[];
  sceneIndex: number;
  isPaused: boolean;
  onToggle: () => void;
  onSeek: (index: number) => void;
  onExit: () => void;
};

const LABELS = {
  en: {
    prev: "Previous",
    next: "Next",
    play: "Play",
    pause: "Pause",
    exit: "Close film",
    scene: "Scene",
  },
  es: {
    prev: "Anterior",
    next: "Siguiente",
    play: "Reproducir",
    pause: "Pausar",
    exit: "Cerrar película",
    scene: "Escena",
  },
};

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-current">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  play: "M8 5v14l11-7z",
  pause: "M7 5h4v14H7zm6 0h4v14h-4z",
  prev: "M6 5h2v14H6zm3.5 7L18 5v14z",
  next: "M16 5h2v14h-2zM6 5l8.5 7L6 19z",
  exit: "M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z",
};

// YouTube-style transport: tap a segment to jump, keyboard space/arrows/escape.
export function PlayerControls({
  sceneMs,
  sceneIndex,
  isPaused,
  onToggle,
  onSeek,
  onExit,
}: Props) {
  const { locale } = useT();
  const l = LABELS[locale];

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === " ") {
        event.preventDefault();
        onToggle();
      } else if (event.key === "ArrowRight") onSeek(sceneIndex + 1);
      else if (event.key === "ArrowLeft") onSeek(sceneIndex - 1);
      else if (event.key === "Escape") onExit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onToggle, onSeek, onExit, sceneIndex]);

  const button =
    "grid size-12 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-95";

  return (
    <>
      <button
        onClick={onExit}
        aria-label={l.exit}
        className={`${button} absolute left-4 top-[calc(7vh+12px)] z-40`}
      >
        <Icon d={ICONS.exit} />
      </button>

      <div className="absolute inset-x-0 bottom-[7vh] z-40 flex flex-col gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10">
        <div className="flex gap-1" role="group" aria-label={l.scene}>
          {sceneMs.map((ms, i) => (
            <button
              key={i}
              onClick={() => onSeek(i)}
              aria-label={`${l.scene} ${i + 1}`}
              aria-current={i === sceneIndex ? "step" : undefined}
              className="group flex h-6 flex-1 items-center"
            >
              <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition group-hover:h-1.5">
                <span
                  key={i === sceneIndex ? `active-${sceneIndex}` : i}
                  className="absolute inset-y-0 left-0 bg-accent"
                  style={
                    i < sceneIndex
                      ? { width: "100%" }
                      : i === sceneIndex
                        ? {
                            width: "100%",
                            animation: `segment-fill ${ms}ms linear forwards`,
                            animationPlayState: isPaused ? "paused" : "running",
                          }
                        : { width: "0%" }
                  }
                />
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => onSeek(sceneIndex - 1)}
            aria-label={l.prev}
            className={button}
          >
            <Icon d={ICONS.prev} />
          </button>
          <button
            onClick={onToggle}
            aria-label={isPaused ? l.play : l.pause}
            className="grid size-16 place-items-center rounded-full bg-white text-black shadow-lg transition active:scale-95"
          >
            <Icon d={isPaused ? ICONS.play : ICONS.pause} />
          </button>
          <button
            onClick={() => onSeek(sceneIndex + 1)}
            aria-label={l.next}
            className={button}
          >
            <Icon d={ICONS.next} />
          </button>
          <span className="absolute right-4 text-sm tabular-nums text-white/70">
            {sceneIndex + 1} / {sceneMs.length}
          </span>
        </div>
      </div>
    </>
  );
}
