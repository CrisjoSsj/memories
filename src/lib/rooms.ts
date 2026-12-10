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
): Promise<Room> {
  await ensureUserId();
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const { data, error } = await supabase()
      .from("rooms")
      .insert({ code: randomCode(), honoree: honoree.trim(), occasion })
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

export async function postMessage(input: {
  roomId: string;
  authorName: string;
  body: string;
  photo: Blob | null;
}): Promise<void> {
  const userId = await ensureUserId();
  let photoPath: string | null = null;
  if (input.photo) {
    photoPath = `${userId}/${crypto.randomUUID()}.jpg`;
    const { error } = await supabase()
      .storage.from("photos")
      .upload(photoPath, input.photo, { contentType: "image/jpeg" });
    if (error)
      throw new Error(
        "Your photo didn't upload. Try again or send without it.",
      );
  }
  const { error } = await supabase().from("messages").insert({
    room_id: input.roomId,
    author_name: input.authorName.trim(),
    body: input.body.trim(),
    photo_path: photoPath,
  });
  if (error)
    throw new Error(
      "This room may be closed, or the connection dropped. Try again.",
    );
}
