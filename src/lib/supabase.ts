import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  }
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY);
  return client;
}

// Hosts and guests never sign up: an anonymous session is enough for RLS ownership.
export async function ensureUserId(): Promise<string> {
  const auth = supabase().auth;
  const { data } = await auth.getSession();
  if (data.session) return data.session.user.id;
  const { data: signedIn, error } = await auth.signInAnonymously();
  if (error || !signedIn.user) {
    throw new Error(
      "We couldn't start your session. Check your connection and try again.",
    );
  }
  return signedIn.user.id;
}

export function photoUrl(path: string): string {
  return supabase().storage.from("photos").getPublicUrl(path).data.publicUrl;
}
