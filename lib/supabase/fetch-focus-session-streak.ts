"use server";

import { getFocusSessionsDb } from "./get-focus-sessions-db";
import { getUserDb } from "./get-user-db";
import { createServerClient } from "./server";

export async function fetchFocusSessionStreak(): Promise<number> {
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
    // Get user's account creation time
    const { data: userData, error: userError } = await getUserDb()
      .select("created_at")
      .eq("user_id", user.id)
      .single();

    if (userError || !userData) {
      console.error("Error fetching user data:", userError);
      throw new Error("Failed to fetch user data");
    }

    const accountCreationTime = new Date(userData.created_at);

    // Get all focus sessions for the user
    const { data: sessions, error: sessionsError } = await getFocusSessionsDb()
      .select("start_time, end_time, duration")
      .eq("user_id", user.id)
      .order("start_time", { ascending: true });

    if (sessionsError) {
      console.error("Error fetching focus sessions:", sessionsError);
      throw new Error("Failed to fetch focus sessions");
    }

    if (!sessions || sessions.length === 0) {
      return 0;
    }

    // Group sessions by day based on user's account creation time
    const sessionsByDay = new Map<string, number>();

    sessions.forEach((session) => {
      const sessionStart = new Date(session.start_time);
      const sessionEnd = new Date(session.end_time);

      // Calculate the day key based on user's account creation time
      // Day rollover happens at the same time of day as account creation
      const dayKey = getDayKey(sessionStart, accountCreationTime);

      // Add duration to the day's total
      const currentTotal = sessionsByDay.get(dayKey) || 0;
      sessionsByDay.set(dayKey, currentTotal + session.duration);
    });

    // Convert to array and sort by date
    const daysWithSessions = Array.from(sessionsByDay.entries())
      .filter(([_, totalDuration]) => totalDuration >= 30 * 60) // At least 30 minutes (1800 seconds)
      .map(([dayKey, totalDuration]) => ({ dayKey, totalDuration }))
      .sort((a, b) => a.dayKey.localeCompare(b.dayKey));

    if (daysWithSessions.length === 0) {
      return 0;
    }

    // Calculate current streak
    let currentStreak = 0;
    const today = getDayKey(new Date(), accountCreationTime);

    // Start from the most recent day and work backwards
    for (let i = daysWithSessions.length - 1; i >= 0; i--) {
      const day = daysWithSessions[i];

      // Check if this day is consecutive to the previous day
      if (i === daysWithSessions.length - 1) {
        // First day in our backwards iteration
        currentStreak = 1;
      } else {
        const previousDay = daysWithSessions[i + 1];
        const currentDayDate = new Date(day.dayKey);
        const previousDayDate = new Date(previousDay.dayKey);

        // Check if days are consecutive (difference of 1 day)
        const dayDiff = Math.floor(
          (previousDayDate.getTime() - currentDayDate.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        if (dayDiff === 1) {
          currentStreak++;
        } else {
          break; // Streak broken
        }
      }
    }

    return currentStreak;
  } catch (error) {
    console.error("Error in fetchFocusSessionStreak:", error);
    throw new Error("Failed to fetch focus session streak");
  }
}

/**
 * Gets a day key based on the user's account creation time.
 * Day rollover happens at the same time of day as when the user created their account.
 */
function getDayKey(date: Date, accountCreationTime: Date): string {
  const accountCreationHour = accountCreationTime.getHours();
  const accountCreationMinute = accountCreationTime.getMinutes();
  const accountCreationSecond = accountCreationTime.getSeconds();

  // Create a date object for the current day at the account creation time
  const dayStart = new Date(date);
  dayStart.setHours(
    accountCreationHour,
    accountCreationMinute,
    accountCreationSecond,
    0
  );

  // If the current time is before the account creation time on this day,
  // the session belongs to the previous day
  if (date < dayStart) {
    dayStart.setDate(dayStart.getDate() - 1);
  }

  // Return ISO string for consistent day key
  return dayStart.toISOString().split("T")[0];
}
