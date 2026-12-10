"use client";

import type { AuthError, User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type HostSession =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "host"; email: string };

const MIN_PASSWORD_LENGTH = 8;

function toSession(user: User | null | undefined): HostSession {
  if (!user || user.is_anonymous || !user.email) return { status: "guest" };
  return { status: "host", email: user.email };
}

function friendlyAuthError(error: AuthError): string {
  const code = error.code ?? "";
  if (code === "invalid_credentials")
    return "That email and password don't match. Try again.";
  if (code === "user_already_exists" || code === "email_exists") {
    return "There's already an account with that email. Switch to Sign in.";
  }
  if (code === "weak_password")
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`;
  if (code === "over_request_rate_limit")
    return "Too many tries. Wait a minute and try again.";
  return "We couldn't sign you in. Check your connection and try again.";
}

export async function signUp(email: string, password: string): Promise<void> {
  const { data, error } = await supabase().auth.signUp({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(friendlyAuthError(error));
  if (!data.session)
    throw new Error("We couldn't sign you in yet. Try signing in.");
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase().auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(friendlyAuthError(error));
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut();
}

export function useHostSession(): HostSession {
  const [session, setSession] = useState<HostSession>({ status: "loading" });

  useEffect(() => {
    const auth = supabase().auth;
    auth
      .getSession()
      .then(({ data }) => setSession(toSession(data.session?.user)));
    const { data } = auth.onAuthStateChange((_event, next) =>
      setSession(toSession(next?.user)),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}

export { MIN_PASSWORD_LENGTH };
