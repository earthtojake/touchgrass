"use client";

import { createBrowserClient } from "./client";

export const ensureAnonymousAuth = async () => {
  const supabase = createBrowserClient();

  let {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error("Error signing in anonymously:", error);
      throw new Error("Failed to authenticate user");
    }
    console.log("User signed in anonymously");
    session = data.session;
  }

  if (!session) {
    throw new Error("Missing session");
  }

  console.log("user is authenticated", session);
  return session;
};
