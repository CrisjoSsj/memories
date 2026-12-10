import { ensureUserId, supabase } from "./supabase";
import type { OccasionId } from "./templates";
import type { Message, Room } from "./types";

const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const CODE_LENGTH = 6;
const MAX_CODE_ATTEMPTS = 3;
const UNIQUE_VIOLATION = "23505";

function randomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join(
    "",
  );
}

export async function createRoom(
  honoree: string,
  occasion: OccasionId,
  cover: Blob | null = null,
): Promise<Room> {
  const userId = await ensureUserId();
  let coverPath: string | null = null;
  if (cover) {
    coverPath = `${userId}/${crypto.randomUUID()}.jpg`;
    const { error } = await supabase()
      .storage.from("photos")
      .upload(coverPath, cover, { contentType: "image/jpeg" });
    if (error) throw new Error("Their photo didn't upload. Try again or continue without it.");
  }
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const { data, error } = await supabase()
      .from("rooms")
      .insert({ code: randomCode(), honoree: honoree.trim(), occasion, cover_path: coverPath })
      .select()
      .single();
    if (!error) return data as Room;
    if (error.code !== UNIQUE_VIOLATION) break;
  }
  throw new Error("We couldn't create the room. Please try again.");
}

export async function getRoom(code: string): Promise<Room | null> {
  const { data, error } = await supabase().rpc("get_room_by_code", {
    p_code: code,
  });
  if (error)
    throw new Error("We couldn't open this room. Check your connection.");
  return ((data as Room[] | null) ?? [])[0] ?? null;
}

export async function listMessages(roomId: string): Promise<Message[]> {
  const { data, error } = await supabase()
    .from("messages")
    .select()
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });
  if (error) throw new Error("We couldn't load the messages. Please refresh.");
  return data as Message[];
}

export async function closeRoom(roomId: string): Promise<void> {
  const { error } = await supabase()
    .from("rooms")
    .update({ status: "closed", closed_at: new Date().toISOString() })
    .eq("id", roomId);
  if (error) throw new Error("We couldn't close the room. Please try again.");
}

const VIDEO_EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

async function uploadMedia(path: string, file: Blob, contentType: string, failure: string) {
  const { error } = await supabase()
    .storage.from("photos")
    .upload(path, file, { contentType });
  if (error) throw new Error(failure);
}

export async function postMessage(input: {
  roomId: string;
  authorName: string;
  body: string;
  photo: Blob | null;
  video: File | null;
}): Promise<void> {
  const userId = await ensureUserId();
  let photoPath: string | null = null;
  let videoPath: string | null = null;
  if (input.photo) {
    photoPath = `${userId}/${crypto.randomUUID()}.jpg`;
    await uploadMedia(
      photoPath,
      input.photo,
      "image/jpeg",
      "Your photo didn't upload. Try again or send without it.",
    );
  }
  if (input.video) {
    const contentType = input.video.type || "video/mp4";
    const extension = VIDEO_EXTENSIONS[contentType] ?? "mp4";
    videoPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    await uploadMedia(
      videoPath,
      input.video,
      contentType,
      "Your video didn't upload. Check your connection and try again.",
    );
  }
  const { error } = await supabase().from("messages").insert({
    room_id: input.roomId,
    author_name: input.authorName.trim(),
    body: input.body.trim(),
    photo_path: photoPath,
    video_path: videoPath,
  });
  if (error)
    throw new Error(
      "This room may be closed, or the connection dropped. Try again.",
    );
}
