"use server";

import { createAdminClient } from "./admin";
import { createServerClient } from "./server";

export interface FocusSession {
  id?: string;
  user_id: string;
  duration: number;
  start_time: string;
  end_time: string;
  created_at?: string;
}

export async function storeFocusSession(
  durationSeconds: number
): Promise<FocusSession> {
  const supabase = await createServerClient();

  // Verify the user is authenticated by getting their session
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    console.error("Auth error:", authError);
    throw new Error("Authentication error");
  }

  if (!user) {
    throw new Error("User not authenticated");
  }

  // Calculate timestamps
  const endTime = new Date().toISOString();
  const startTime = new Date(Date.now() - durationSeconds * 1000).toISOString();

  const focusSession: Omit<FocusSession, "id" | "created_at"> = {
    user_id: user.id,
    duration: durationSeconds,
    start_time: startTime,
    end_time: endTime,
  };

  const adminClient = await createAdminClient();
  const { data, error } = await adminClient
    .from("focus-sessions")
    .insert([focusSession])
    .select()
    .single();

  if (error) {
    console.error("Error storing focus session:", error);
    throw new Error("Something went wrong");
  }

  console.log("focus session stored", data);

  return data;
}
