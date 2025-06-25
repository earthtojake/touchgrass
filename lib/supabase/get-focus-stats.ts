"use server";

import { createAdminClient } from "./admin";
import { createServerClient } from "./server";

export interface FocusStats {
  totalDuration: number;
  lastDuration: number;
  longestDuration: number;
}

export async function getFocusStats(): Promise<FocusStats> {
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
    // Get all focus sessions for the user
    const admin = await createAdminClient();
    const { data: sessions, error } = await admin
      .from("focus-sessions")
      .select("duration, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching focus sessions:", error);
      throw new Error("Failed to fetch focus sessions");
    }

    if (!sessions || sessions.length === 0) {
      return {
        totalDuration: 0,
        lastDuration: 0,
        longestDuration: 0,
      };
    }

    // Calculate statistics
    const totalDuration = sessions.reduce(
      (sum, session) => sum + session.duration,
      0
    );
    const lastDuration = sessions[0]?.duration || 0;
    const longestDuration = Math.max(
      ...sessions.map((session) => session.duration)
    );

    return {
      totalDuration,
      lastDuration,
      longestDuration,
    };
  } catch (error) {
    console.error("Error in getFocusStats:", error);
    throw new Error("Failed to get focus statistics");
  }
}
