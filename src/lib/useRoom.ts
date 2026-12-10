"use client";

import { useEffect, useState } from "react";
import { errorKeyOf, type ErrorKey } from "./errors";
import { getRoom } from "./rooms";
import type { Room } from "./types";

type RoomState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; errorKey: ErrorKey }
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
        (err: unknown) =>
          isActive && setState({ status: "error", errorKey: errorKeyOf(err) }),
      );
    return () => {
      isActive = false;
    };
  }, [code]);

  return [state, setState] as const;
}
