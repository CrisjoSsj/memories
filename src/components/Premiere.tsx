"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { playScore, type Score } from "@/lib/music";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import type { Message, Room } from "@/lib/types";
import { CreditsScene, MessageScene, Poster, TitleScene } from "./PremiereScenes";

const TITLE_MS = 5000;
const CREDITS_MS = 9000;
const MESSAGE_BASE_MS = 4500;
const MESSAGE_MS_PER_CHAR = 25;
const MESSAGE_MAX_MS = 9000;

type Scene =
  | { kind: "title"; ms: number }
  | { kind: "message"; ms: number; message: Message }
  | { kind: "credits"; ms: number };

type Phase = "poster" | "playing" | "paused" | "ended";

function buildScenes(messages: Message[]): Scene[] {
  return [
    { kind: "title", ms: TITLE_MS },
    ...messages.map((message) => ({
      kind: "message" as const,
      message,
      ms: Math.min(
        MESSAGE_BASE_MS + message.body.length * MESSAGE_MS_PER_CHAR,
        MESSAGE_MAX_MS,
      ),
    })),
    { kind: "credits", ms: CREDITS_MS },
  ];
}

export function Premiere({
  room,
  messages,
}: {
  room: Room;
  messages: Message[];
}) {
  const template = templateFor(room.occasion);
  const scenes = useMemo(() => buildScenes(messages), [messages]);
  const [phase, setPhase] = useState<Phase>("poster");
  const [sceneIndex, setSceneIndex] = useState(0);
  const scoreRef = useRef<Score | null>(null);

  function startMusic() {
    scoreRef.current?.stop();
    scoreRef.current = playScore(template.music);
  }

  function stopMusic() {
    scoreRef.current?.stop();
    scoreRef.current = null;
  }

  useEffect(() => stopMusic, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setTimeout(() => {
      if (sceneIndex + 1 < scenes.length) {
        setSceneIndex(sceneIndex + 1);
      } else {
        stopMusic();
        setPhase("ended");
      }
    }, scenes[sceneIndex].ms);
    return () => window.clearTimeout(timer);
  }, [phase, sceneIndex, scenes]);

  function play() {
    setSceneIndex(0);
    startMusic();
    setPhase("playing");
  }

  function togglePause() {
    if (phase === "playing") {
      stopMusic();
      setPhase("paused");
    } else if (phase === "paused") {
      startMusic();
      setPhase("playing");
    }
  }

  const scene = scenes[sceneIndex];
  const isPaused = phase === "paused";
  const progress = ((sceneIndex + 1) / scenes.length) * 100;

  return (
    <main
      style={themeStyle(template)}
      className="grain relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-film text-glow"
    >
      <div className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_180px_rgba(0,0,0,0.85)]" />
      <div className="absolute inset-x-0 top-0 z-30 h-[7vh] bg-black" />
      <div className="absolute inset-x-0 bottom-0 z-30 h-[7vh] bg-black" />

      {phase === "poster" && (
        <Poster
          title={template.titleLine(room.honoree)}
          count={messages.length}
          photo={template.photo}
          onPlay={play}
        />
      )}

      {(phase === "playing" || isPaused) && (
        <div
          key={sceneIndex}
          style={{ "--scene-ms": `${scene.ms}ms` } as CSSProperties}
          className={`absolute inset-0 z-10 ${isPaused ? "[&_*]:[animation-play-state:paused]" : ""}`}
        >
          {scene.kind === "title" && (
            <TitleScene
              template={template.titleLine(room.honoree)}
              label={template.label}
              photo={template.photo}
            />
          )}
          {scene.kind === "message" && <MessageScene message={scene.message} />}
          {scene.kind === "credits" && (
            <CreditsScene honoree={room.honoree} messages={messages} />
          )}
        </div>
      )}

      {phase === "ended" && (
        <div className="relative z-40 flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="anim-rise font-serif text-5xl italic">The end.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={play}
              className="min-h-12 rounded-full bg-glow px-6 font-semibold text-film"
            >
              Watch again
            </button>
            <Link
              href="/"
              className="flex min-h-12 items-center rounded-full border-2 border-glow/50 px-6 font-semibold"
            >
              Make one for someone
            </Link>
          </div>
        </div>
      )}

      {(phase === "playing" || isPaused) && (
        <div className="group absolute inset-x-0 bottom-[7vh] z-40 flex flex-col gap-2 px-4 pb-3">
          <div className="flex justify-center gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
            <button
              onClick={togglePause}
              className="min-h-11 rounded-full bg-black/60 px-5 text-sm font-semibold backdrop-blur"
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
            <button
              onClick={play}
              className="min-h-11 rounded-full bg-black/60 px-5 text-sm font-semibold backdrop-blur"
            >
              Replay
            </button>
          </div>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-glow/15"
            aria-hidden="true"
          >
            <div
              className="h-full bg-accent"
              style={{
                width: `${progress}%`,
                transition: isPaused ? "none" : `width ${scene.ms}ms linear`,
              }}
            />
          </div>
        </div>
      )}
    </main>
  );
}
