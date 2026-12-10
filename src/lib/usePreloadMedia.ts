"use client";

import { useEffect, useState } from "react";

// A slow clip must not hold the whole film hostage: after this, it streams in while playing.
const ITEM_TIMEOUT_MS = 8000;

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

function preloadVideo(url: string, keep: HTMLVideoElement[]): Promise<void> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.oncanplaythrough = () => resolve();
    video.onerror = () => resolve();
    video.src = url;
    video.load();
    keep.push(video);
  });
}

function withTimeout(task: Promise<void>): Promise<void> {
  return Promise.race([
    task,
    new Promise<void>((resolve) => window.setTimeout(resolve, ITEM_TIMEOUT_MS)),
  ]);
}

export function usePreloadMedia(images: string[], videos: string[]) {
  const total = images.length + videos.length;
  const key = [...images, ...videos].join("|");
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    let isActive = true;
    const keep: HTMLVideoElement[] = [];
    const bump = () => isActive && setLoaded((n) => n + 1);
    const tasks = [
      ...images.map((url) => withTimeout(preloadImage(url)).then(bump)),
      ...videos.map((url) => withTimeout(preloadVideo(url, keep)).then(bump)),
    ];
    void Promise.all(tasks);
    return () => {
      isActive = false;
      keep.forEach((video) => video.removeAttribute("src"));
    };
    // The joined key captures the url lists; arrays are rebuilt every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { loaded: Math.min(loaded, total), total, isReady: loaded >= total };
}
