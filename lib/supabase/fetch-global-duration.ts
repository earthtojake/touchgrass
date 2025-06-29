"use server";

import { getUserDb } from "./get-user-db";

/**
 * Fetches the global duration by summing all total_duration values across all users
 * @returns The total global duration in seconds
 */
export async function fetchGlobalDuration(): Promise<number> {
  try {
    const { data, error } = await getUserDb().select("total_duration");

    if (error) {
      console.error("Error fetching global duration:", error);
      throw new Error("Failed to fetch global duration");
    }

    if (!data || data.length === 0) {
      return 0;
    }

    // Sum all total_duration values
    const globalDuration = data.reduce((sum, user) => {
      return sum + (user.total_duration || 0);
    }, 0);

    return globalDuration;
  } catch (error) {
    console.error("Error in fetchGlobalDuration:", error);
    throw new Error("Failed to fetch global duration");
  }
}
