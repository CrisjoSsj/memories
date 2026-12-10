"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { playScore, type Score } from "@/lib/music";
import { roomBackdrop } from "@/lib/backdrop";
import { useT } from "@/lib/i18n";
import { templateFor } from "@/lib/templates";
import { themeStyle } from "@/lib/theme";
import { photoUrl } from "@/lib/supabase";
import { usePreloadMedia } from "@/lib/usePreloadMedia";
import { FilmLoader } from "./FilmLoader";
import type { Message, Room } from "@/lib/types";
import {
  CreditsScene,
  MessageScene,
  Poster,
  TitleScene,
} from "./PremiereScenes";
import { PlayerControls } from "./PlayerControls";
import { PremiereShareButton } from "./PremiereShareButton";

const TITLE_MS = 5000;
const CREDITS_MS = 9000;
const MESSAGE_BASE_MS = 4500;
const MESSAGE_MS_PER_CHAR = 25;
const MESSAGE_MAX_MS = 9000;
// A video scene ends when the clip ends; this cap keeps a long clip from stalling the film.
const VIDEO_MAX_MS = 30000;

type Scene =
  | { kind: "title"; ms: number }
  | { kind: "message"; ms: number; message: Message }
  | { kind: "credits"; ms: number };

type Phase = "poster" | "playing" | "paused" | "ended";

function messageMs(message: Message): number {
  if (message.video_path) return VIDEO_MAX_MS;
  return Math.min(
    MESSAGE_BASE_MS + message.body.length * MESSAGE_MS_PER_CHAR,
    MESSAGE_MAX_MS,
  );
}

// A message with both a photo and a video plays as two cuts: the photo first, then the clip.
function splitMedia(message: Message): Message[] {
  if (!message.photo_path || !message.video_path) return [message];
  return [
    { ...message, video_path: null },
    { ...message, id: `${message.id}-video`, photo_path: null },
  ];
}

function buildScenes(messages: Message[]): Scene[] {
  return [
    { kind: "title", ms: TITLE_MS },
    ...messages.flatMap(splitMedia).map((message) => ({
      kind: "message" as const,
      message,
      ms: messageMs(message),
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
  const { t } = useT();
  const copy = t.occasions[room.occasion];
  const scenes = useMemo(() => buildScenes(messages), [messages]);
  const authorCount = useMemo(
    () => new Set(messages.map((m) => m.author_name.trim().toLowerCase())).size,
    [messages],
  );
  const media = useMemo(() => {
    const images = [roomBackdrop(room)];
    const videos: string[] = [];
    for (const m of messages) {
      if (m.photo_path) images.push(photoUrl(m.photo_path));
      if (m.video_path) videos.push(photoUrl(m.video_path));
    }
    return { images, videos };
  }, [room, messages]);
  const preload = usePreloadMedia(media.images, media.videos);
  const [phase, setPhase] = useState<Phase>("poster");
  const [sceneIndex, setSceneIndex] = useState(0);
  const scoreRef = useRef<Score | null>(null);

  const stopMusic = useCallback(() => {
    scoreRef.current?.stop();
    scoreRef.current = null;
  }, []);

  function startMusic() {
    scoreRef.current?.stop();
    scoreRef.current = playScore(template.music);
  }

  useEffect(() => stopMusic, [stopMusic]);

  const advance = useCallback(() => {
    setSceneIndex((index) => {
      if (index + 1 < scenes.length) return index + 1;
      stopMusic();
      setPhase("ended");
      return index;
    });
  }, [scenes.length, stopMusic]);

  const scene = scenes[sceneIndex];
  const isVideoScene =
    scene.kind === "message" && Boolean(scene.message.video_path);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setTimeout(advance, scene.ms);
    return () => window.clearTimeout(timer);
  }, [phase, sceneIndex, scene.ms, advance]);

  useEffect(() => {
    scoreRef.current?.duck(phase === "playing" && isVideoScene);
  }, [phase, isVideoScene, sceneIndex]);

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

  const goTo = useCallback(
    (index: number) => {
      setSceneIndex(Math.max(0, Math.min(index, scenes.length - 1)));
    },
    [scenes.length],
  );

  function exit() {
    stopMusic();
    setSceneIndex(0);
    setPhase("poster");
  }

  const isPaused = phase === "paused";
  const filmPath = `/p/${room.code}`;

  return (
    <main
      style={themeStyle(template)}
      className="grain relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-film text-glow"
    >
      <div className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_180px_rgba(0,0,0,0.85)]" />
      <div className="absolute inset-x-0 top-0 z-30 h-[7vh] bg-black" />
      <div className="absolute inset-x-0 bottom-0 z-30 h-[7vh] bg-black" />

      {phase === "poster" && !preload.isReady && (
        <div className="absolute inset-0 z-40">
          <FilmLoader label={`${t.states.rolling} ${preload.loaded}/${preload.total}`} />
        </div>
      )}

      {phase === "poster" && preload.isReady && (
        <Poster
          honoree={room.honoree}
          dedication={copy.dedication}
          authorCount={authorCount}
          photo={roomBackdrop(room)}
          onPlay={play}
          share={<PremiereShareButton path={filmPath} honoree={room.honoree} />}
        />
      )}

      {(phase === "playing" || isPaused) && (
        <div
          key={sceneIndex}
          style={{ "--scene-ms": `${scene.ms}ms` } as CSSProperties}
          className={`scene-cut absolute inset-0 z-10 ${isPaused ? "[&_*]:[animation-play-state:paused]" : ""}`}
        >
          {scene.kind === "title" && (
            <TitleScene
              template={copy.titleLine(room.honoree)}
              label={copy.label}
              photo={roomBackdrop(room)}
            />
          )}
          {scene.kind === "message" && (
            <MessageScene
              message={scene.message}
              isPaused={isPaused}
              onVideoEnd={advance}
            />
          )}
          {scene.kind === "credits" && (
            <CreditsScene honoree={room.honoree} messages={messages} photo={roomBackdrop(room)} />
          )}
        </div>
      )}

      {phase === "ended" && (
        <div className="relative z-40 flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="anim-rise font-serif text-5xl italic">{t.premiere.end}</p>
          <div className="flex w-full max-w-xs flex-col gap-3">
            <PremiereShareButton path={filmPath} honoree={room.honoree} />
            <button
              onClick={play}
              className="min-h-12 rounded-full border-2 border-glow/50 px-6 font-semibold"
            >
              {t.premiere.again}
            </button>
            <Link
              href="/"
              className="flex min-h-12 items-center justify-center rounded-full px-6 font-semibold underline underline-offset-4"
            >
              {t.premiere.makeOne}
            </Link>
          </div>
        </div>
      )}

      {(phase === "playing" || isPaused) && (
        <PlayerControls
          sceneMs={scenes.map((s) => s.ms)}
          sceneIndex={sceneIndex}
          isPaused={isPaused}
          onToggle={togglePause}
          onSeek={goTo}
          onExit={exit}
        />
      )}
    </main>
  );
}
