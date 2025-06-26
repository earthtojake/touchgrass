"use server";

import { TablesInsert, TablesUpdate } from "@/types/database.types";

import { getFocusSessionsDb } from "./get-focus-sessions-db";
import { getUserDb } from "./get-user-db";
import { createServerClient } from "./server";

export async function insertFocusSession(durationSeconds: number) {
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

  const focusSession: TablesInsert<"focus_sessions"> = {
    user_id: user.id,
    duration: durationSeconds,
    start_time: startTime,
    end_time: endTime,
  };

  const userRow = await getUserDb()
    .select(
      `
      *,
      last_session_row:focus_sessions!users_last_session_fkey(*),
      longest_session_row:focus_sessions!users_longest_session_fkey(*)
    `
    )
    .eq("user_id", user.id)
    .single();

  const { data: focusSessionData, error } = await getFocusSessionsDb()
    .insert([focusSession])
    .select()
    .single();

  if (error) {
    console.error("Error storing focus session:", error);
    throw new Error("Something went wrong");
  }

  if (!focusSessionData) {
    console.error("Error storing focus session:", error);
    throw new Error("Something went wrong");
  }

  if (!userRow.data) {
    // insert user
    const { error } = await getUserDb().insert({
      user_id: user.id,
      last_session: focusSessionData.id,
      longest_session: focusSessionData.id,
      total_duration: focusSessionData.duration,
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Error inserting user:", error);
      throw new Error("Something went wrong");
    }
  } else {
    // update user
    const userUpdates: TablesUpdate<"users"> = {
      total_duration: userRow.data.total_duration + focusSessionData.duration,
      last_session: focusSessionData.id,
      updated_at: new Date().toISOString(),
    };

    if (focusSessionData.duration > userRow.data.longest_session_row.duration) {
      userUpdates.longest_session = focusSessionData.id;
    }

    const { error } = await getUserDb()
      .update(userUpdates)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error updating user:", error);
      throw new Error("Something went wrong");
    }
  }

  return focusSessionData;
}
