"use server";

import { getStartOfDay } from "../get-start-of-day";
import { getStartOfWeek } from "../get-start-of-week";
import { createAdminClient } from "./admin";
import { getFocusSessionsDb } from "./get-focus-sessions-db";

export interface LeaderboardEntry {
  userId: string;
  username: string;
  duration: number;
}

export type LeaderboardType = "total" | "longest";

export type LeaderboardTimeframe = "all" | "week" | "day";

export async function fetchLeaderboard(
  type: LeaderboardType,
  timeframe: LeaderboardTimeframe = "all",
  limit: number = 50
): Promise<LeaderboardEntry[]> {
  const startDate =
    timeframe === "week"
      ? getStartOfWeek()
      : timeframe === "day"
      ? getStartOfDay()
      : undefined;

  if (type === "longest") {
    try {
      // Build the query
      let query = getFocusSessionsDb()
        .select(
          `
        id,
        duration,
        created_at,
        users!users_longest_session_fkey(
          user_id,
          username,
          is_public
        )
      `
        )
        .not("users.is_public", "is", false); // Only include users that are public

      // Add date filter if startDate is specified
      if (startDate) {
        query = query.gte("created_at", startDate.toISOString());
      }

      const { data: leaderboardData, error } = await query;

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
          duration: session.duration,
        }))
        .sort((a, b) => b.duration - a.duration)
        .slice(0, limit);

      return leaderboard;
    } catch (error) {
      console.error("Error in getLeaderboard:", error);
      throw new Error("Failed to get leaderboard");
    }
  } else {
    // total
    try {
      const { data: leaderboardData, error } = await createAdminClient().rpc(
        "get_total_leaderboard_v2",
        {
          timeframe_param: startDate?.toISOString(),
          limit_count: limit,
        }
      );

      if (error) {
        console.error("Error fetching total leaderboard data:", error);
        throw new Error("Failed to fetch total leaderboard data");
      }

      if (!leaderboardData || leaderboardData.length === 0) {
        return [];
      }

      // Transform the data to match the expected format
      const leaderboard: LeaderboardEntry[] = leaderboardData.map((user) => ({
        userId: user.user_id,
        username: user.username!,
        duration: user.total_duration,
      }));

      return leaderboard;
    } catch (error) {
      console.error("Error in fetchTotalLeaderboard:", error);
      throw new Error("Failed to get total leaderboard");
    }
  }
}
