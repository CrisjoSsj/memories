import { photoUrl } from "./supabase";
import { templateFor } from "./templates";
import type { Room } from "./types";

// The honoree's own photo beats any stock occasion photo.
export function roomBackdrop(
  room: Pick<Room, "cover_path" | "occasion">,
): string {
  return room.cover_path
    ? photoUrl(room.cover_path)
    : templateFor(room.occasion).photo;
}

export function roomCoverUrl(room: Pick<Room, "cover_path">): string | null {
  return room.cover_path ? photoUrl(room.cover_path) : null;
}
