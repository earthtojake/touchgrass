"use server";

import { MIN_SESSION_GAP_SECONDS } from "@/configs/focus-session";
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

  try {
    // Calculate timestamps
    const endTime = new Date().toISOString();
    const startTime = new Date(
      Date.now() - durationSeconds * 1000
    ).toISOString();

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
      last_session_row:focus_sessions!users_last_session_fkey(end_time),
      longest_session_row:focus_sessions!users_longest_session_fkey(duration)
    `
      )
      .eq("user_id", user.id)
      .single();

    if (userRow.data?.last_session_row) {
      const lastSessionEndTime = userRow.data.last_session_row.end_time;

      // Check if there's at least a 30-second gap between sessions
      const timeDiffMs =
        new Date(startTime).getTime() - new Date(lastSessionEndTime).getTime();
      const timeDiffSeconds = timeDiffMs / 1000;

      if (timeDiffSeconds < MIN_SESSION_GAP_SECONDS) {
        console.error(
          `Must wait at least ${MIN_SESSION_GAP_SECONDS} seconds between focus sessions`
        );
        throw new Error(
          `Must wait at least ${MIN_SESSION_GAP_SECONDS} seconds between focus sessions`
        );
      }
    }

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
        is_public: false,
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

      if (
        !userRow.data.longest_session_row ||
        focusSessionData.duration > userRow.data.longest_session_row.duration
      ) {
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
  } catch (_error) {
    throw new Error("Something went wrong");
  }
}
