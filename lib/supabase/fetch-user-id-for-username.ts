"use server";

import { getUserDb } from "./get-user-db";

export async function fetchUserIdForUsername(
  username: string
): Promise<string | null> {
  const { data, error } = await getUserDb()
    .select("user_id")
    .eq("username", username)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // No rows returned - username doesn't exist
      return null;
    }
    throw new Error(`Failed to fetch user: ${error.message}`);
  }

  return data?.user_id || null;
}
