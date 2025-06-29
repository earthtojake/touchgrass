"use server";

import { getUserDb } from "./get-user-db";
import { createServerClient } from "./server";

export async function setWeeklyGoal(weeklyGoalSeconds: number) {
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

  // Use admin client for database operations
  const { data, error } = await getUserDb()
    .update({
      weekly_goal: weeklyGoalSeconds,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    console.error("Error setting weekly_goal:", error);
    throw new Error("Failed to set weekly goal");
  }

  return data;
}
