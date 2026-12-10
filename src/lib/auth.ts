"use client";

import type { AuthError, User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { AppError, type ErrorKey } from "./errors";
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

function authErrorKey(error: AuthError): ErrorKey {
  const code = error.code ?? "";
  if (code === "invalid_credentials") return "authInvalid";
  if (code === "user_already_exists" || code === "email_exists") return "authExists";
  if (code === "weak_password") return "authWeak";
  if (code === "over_request_rate_limit") return "authRate";
  return "authGeneric";
}

export async function signUp(email: string, password: string): Promise<void> {
  const { data, error } = await supabase().auth.signUp({
    email: email.trim(),
    password,
  });
  if (error) throw new AppError(authErrorKey(error));
  if (!data.session)
    throw new AppError("authNoSession");
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase().auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new AppError(authErrorKey(error));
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
