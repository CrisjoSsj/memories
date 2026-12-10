import type { OccasionId } from "./templates";

export type Room = {
  id: string;
  code: string;
  owner_id: string;
  honoree: string;
  occasion: OccasionId;
  status: "open" | "closed";
  cover_path: string | null;
  created_at: string;
  closed_at: string | null;
};

export type Message = {
  id: string;
  room_id: string;
  author_id: string;
  author_name: string;
  body: string;
  photo_path: string | null;
  video_path: string | null;
  created_at: string;
};

export const MAX_BODY_LENGTH = 280;
export const MAX_NAME_LENGTH = 40;
export const MAX_HONOREE_LENGTH = 60;
