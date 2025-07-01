"use server";

import { DEFAULT_WEEKLY_GOAL_SECONDS } from "@/configs/focus-session";
import { getStartOfWeek } from "@/lib/get-start-of-week";
import { UserInfo } from "@/types/user.types";

import { getFocusSessionsDb } from "./get-focus-sessions-db";
import { getUserDb } from "./get-user-db";
import { createServerClient } from "./server";

export async function fetchUserInfo(): Promise<UserInfo | null> {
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
    throw new Error("Not authenticated");
  }

  try {
    // Get the start of last week (Monday 12am)
    const startOfLastWeek = getStartOfWeek();
    console.log("startOfLastWeek", startOfLastWeek);

    // Get user row and weekly sessions in parallel
    const [userRowResult, weeklySessionsResult] = await Promise.all([
      getUserDb()
        .select(
          `
          *,
          last_session_row:focus_sessions!users_last_session_fkey(*),
          longest_session_row:focus_sessions!users_longest_session_fkey(*)
        `
        )
        .eq("user_id", user.id)
        .maybeSingle(),
      getFocusSessionsDb()
        .select("duration")
        .eq("user_id", user.id)
        .gte("created_at", startOfLastWeek.toISOString()),
    ]);

    const { data: userRow, error: userError } = userRowResult;
    const { data: weeklySessions, error: weeklyError } = weeklySessionsResult;

    if (userError) {
      console.error("Error fetching user row:", userError);
      throw new Error("Failed to fetch user row");
    }

    if (weeklyError) {
      console.error("Error fetching weekly sessions:", weeklyError);
      throw new Error("Failed to fetch weekly sessions");
    }

    if (!userRow) {
      return null;
    }

    // Calculate total weekly duration
    const weeklyDuration =
      weeklySessions?.reduce((total, session) => total + session.duration, 0) ??
      0;

    return {
      userId: userRow.user_id,
      totalDuration: userRow.total_duration,
      lastDuration: userRow.last_session_row?.duration ?? 0,
      longestDuration: userRow.longest_session_row?.duration ?? 0,
      weeklyDuration,
      username: userRow.username,
      isPublic: !!userRow.is_public,
      weeklyGoal: userRow.weekly_goal ?? DEFAULT_WEEKLY_GOAL_SECONDS,
    };
  } catch (error) {
    console.error("Error in getFocusStats:", error);
    throw new Error("Failed to get focus statistics");
  }
}
