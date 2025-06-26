"use server";

import { getUserDb } from "./get-user-db";

export interface TotalLeaderboardEntry {
  userId: string;
  username: string;
  duration: number;
}

export async function fetchTotalLeaderboard(
  limit: number = 50
): Promise<TotalLeaderboardEntry[]> {
  try {
    // Query to get users with non-null usernames and their total duration
    const { data: leaderboardData, error } = await getUserDb()
      .select(
        `
        user_id,
        username,
        total_duration
      `
      )
      .not("username", "is", null) // Only include users with usernames
      .gt("total_duration", 0) // Only include users with some focus time
      .order("total_duration", { ascending: false }) // Sort by total duration descending
      .limit(limit);

    if (error) {
      console.error("Error fetching total leaderboard data:", error);
      throw new Error("Failed to fetch total leaderboard data");
    }

    if (!leaderboardData || leaderboardData.length === 0) {
      return [];
    }

    // Transform the data to match the expected format
    const leaderboard: TotalLeaderboardEntry[] = leaderboardData.map(
      (user) => ({
        userId: user.user_id,
        username: user.username!,
        duration: user.total_duration,
      })
    );

    return leaderboard;
  } catch (error) {
    console.error("Error in fetchTotalLeaderboard:", error);
    throw new Error("Failed to get total leaderboard");
  }
}
