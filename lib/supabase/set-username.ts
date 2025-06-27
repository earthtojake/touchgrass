"use server";

import { validateUsername } from "../validate-username";
import { getUserDb } from "./get-user-db";
import { createServerClient } from "./server";

export async function setUsername(username: string) {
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

  // Validate username
  if (!username || username.trim().length === 0) {
    throw new Error("Username cannot be empty");
  }

  const trimmedUsername = username.trim().toLowerCase();

  const validateResult = validateUsername(trimmedUsername);

  if (!validateResult.isValid) {
    throw new Error(validateResult.error || "Invalid username");
  }

  // Use admin client for database operations
  const { data, error } = await getUserDb()
    .update({
      username: trimmedUsername,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    console.error("Error setting username:", error);
    if (error.code === "23505") {
      throw new Error("Username is taken");
    }
    throw new Error("Failed to set username");
  }

  return data;
}
