"use server";

import { getFocusSessionsDb } from "./get-focus-sessions-db";

export interface LongestLeaderboardEntry {
  userId: string;
  username: string;
  duration: number;
}

export async function fetchLongestLeaderboard(
  limit: number = 50
): Promise<LongestLeaderboardEntry[]> {
  try {
    // Query to get users with non-null usernames and their longest session duration
    const { data: leaderboardData, error } = await getFocusSessionsDb()
      .select(
        `
        id,
        duration,
        users!users_longest_session_fkey(
          user_id,
          username
        )
      `
      )
      .not("users.username", "is", null); // Only include users with usernames

    if (error) {
      console.error("Error fetching leaderboard data:", error);
      throw new Error("Failed to fetch leaderboard data");
    }

    if (!leaderboardData || leaderboardData.length === 0) {
      return [];
    }

    // Transform the data to match the expected format
    const leaderboard: LongestLeaderboardEntry[] = leaderboardData
      .filter((session) => session.users !== null) // Filter out sessions without users
      .map((session) => ({
        userId: session.users!.user_id,
        username: session.users!.username!,
        duration: session.duration,
      }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit);

    return leaderboard;
  } catch (error) {
    console.error("Error in getLeaderboard:", error);
    throw new Error("Failed to get leaderboard");
  }
}
