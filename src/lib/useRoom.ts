"use client";

import { useEffect, useState } from "react";
import { getRoom } from "./rooms";
import type { Room } from "./types";

type RoomState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; room: Room };

export function useRoom(code: string) {
  const [state, setState] = useState<RoomState>({ status: "loading" });

  useEffect(() => {
    let isActive = true;
    getRoom(code)
      .then((room) => {
        if (!isActive) return;
        setState(room ? { status: "ready", room } : { status: "missing" });
      })
      .catch(
        (err: Error) =>
          isActive && setState({ status: "error", message: err.message }),
      );
    return () => {
      isActive = false;
    };
  }, [code]);

  return [state, setState] as const;
}
