"use server";

import { getFocusSessionsDb } from "./get-focus-sessions-db";

export interface LeaderboardEntry {
  userId: string;
  username: string;
  longestSessionDuration: number;
}

export async function getLeaderboard(
  limit: number = 10
): Promise<LeaderboardEntry[]> {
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
    const leaderboard: LeaderboardEntry[] = leaderboardData
      .filter((session) => session.users !== null) // Filter out sessions without users
      .map((session) => ({
        userId: session.users!.user_id,
        username: session.users!.username!,
        longestSessionDuration: session.duration,
      }))
      .sort((a, b) => b.longestSessionDuration - a.longestSessionDuration)
      .slice(0, limit);

    return leaderboard;
  } catch (error) {
    console.error("Error in getLeaderboard:", error);
    throw new Error("Failed to get leaderboard");
  }
}
