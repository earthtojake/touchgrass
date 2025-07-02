import { faker } from "@faker-js/faker";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

const NUM_USERS = 10;
const SESSIONS_PER_USER = 1;

// Load environment variables from .env file
dotenv.config();

// Database types (simplified for the script)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing required environment variables:");
  console.error("NEXT_PUBLIC_SUPABASE_URL:", !!supabaseUrl);
  console.error("SUPABASE_SERVICE_ROLE_KEY:", !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Generate random duration between 30 minutes and 6 hours (in seconds)
function getRandomDuration() {
  const minSeconds = 30 * 60; // 30 minutes
  const maxSeconds = 6 * 60 * 60; // 6 hours
  return Math.floor(Math.random() * (maxSeconds - minSeconds + 1)) + minSeconds;
}

// Generate random username using faker
function getRandomUsername() {
  return faker.internet
    .username()
    .split("_")[0]
    .split(".")[0]
    .replace(/\d/g, "")
    .toLowerCase(); // Take only the first part for single word, remove numbers
}

// Generate random user ID (UUID format)
function getRandomUserId() {
  return faker.string.uuid();
}

// Generate random session times within the last 30 days
function getRandomSessionTimes() {
  const durationSeconds = getRandomDuration();
  const startTime = new Date();
  const endTime = new Date(startTime.getTime() + durationSeconds * 1000);

  return {
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    duration: durationSeconds,
  };
}

async function seedFakeData() {
  console.log("🌱 Starting to seed fake data...");

  try {
    // Generate and insert users
    const users = [];
    for (let i = 0; i < NUM_USERS; i++) {
      const userId = getRandomUserId();
      const username = getRandomUsername();

      users.push({
        user_id: userId,
        username: username,
        total_duration: 0, // Will be calculated after sessions
        is_public: Math.random() > 0.5, // Randomly public/private
        weekly_goal:
          Math.random() > 0.3
            ? Math.floor(Math.random() * 20 + 5) * 3600
            : null, // 5-25 hours or null
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    console.log(`📝 Inserting ${NUM_USERS} users...`);
    const { data: insertedUsers, error: userError } = await supabase
      .from("users")
      .insert(users)
      .select();

    if (userError) {
      console.error("Error inserting users:", userError);
      throw userError;
    }

    console.log(`✅ Successfully inserted ${insertedUsers.length} users`);

    // Generate and insert focus sessions
    const allSessions = [];
    const userUpdates = [];

    for (const user of insertedUsers) {
      let userTotalDuration = 0;
      let userSessions = [];
      let longestSessionId = null;
      let longestSessionDuration = 0;

      // Generate sessions for this user
      for (let j = 0; j < SESSIONS_PER_USER; j++) {
        const { startTime, endTime, duration } = getRandomSessionTimes();

        const session = {
          user_id: user.user_id,
          duration: duration,
          start_time: startTime,
          end_time: endTime,
          created_at: new Date().toISOString(),
        };

        userSessions.push(session);
        userTotalDuration += duration;

        if (duration > longestSessionDuration) {
          longestSessionDuration = duration;
        }
      }

      allSessions.push(...userSessions);

      // Prepare user update data
      userUpdates.push({
        user_id: user.user_id,
        total_duration: userTotalDuration,
        updated_at: new Date().toISOString(),
      });
    }

    console.log(`📝 Inserting ${allSessions.length} focus sessions...`);
    const { data: insertedSessions, error: sessionError } = await supabase
      .from("focus_sessions")
      .insert(allSessions)
      .select();

    if (sessionError) {
      console.error("Error inserting sessions:", sessionError);
      throw sessionError;
    }

    console.log(`✅ Successfully inserted ${insertedSessions.length} sessions`);

    // Update users with total duration and session references
    console.log("🔄 Updating users with session data...");

    for (const user of insertedUsers) {
      const userSessions = insertedSessions.filter(
        (s) => s.user_id === user.user_id
      );
      const lastSession = userSessions.sort(
        (a, b) =>
          new Date(b.end_time).getTime() - new Date(a.end_time).getTime()
      )[0];

      const longestSession = userSessions.sort(
        (a, b) => b.duration - a.duration
      )[0];

      const { error: updateError } = await supabase
        .from("users")
        .update({
          last_session: lastSession.id,
          longest_session: longestSession.id,
          total_duration: userSessions.reduce((sum, s) => sum + s.duration, 0),
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.user_id);

      if (updateError) {
        console.error(`Error updating user ${user.user_id}:`, updateError);
      }
    }

    console.log("✅ Successfully updated all users with session references");

    // Print summary
    console.log("\n📊 Seeding Summary:");
    console.log(`   Users created: ${insertedUsers.length}`);
    console.log(`   Sessions created: ${insertedSessions.length}`);
    console.log(
      `   Average sessions per user: ${(
        insertedSessions.length / insertedUsers.length
      ).toFixed(1)}`
    );

    const totalDuration = insertedSessions.reduce(
      (sum, s) => sum + s.duration,
      0
    );
    const avgSessionDuration = totalDuration / insertedSessions.length;
    console.log(
      `   Total focus time: ${(totalDuration / 3600).toFixed(1)} hours`
    );
    console.log(
      `   Average session duration: ${(avgSessionDuration / 60).toFixed(
        1
      )} minutes`
    );

    console.log("\n🎉 Fake data seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding fake data:", error);
    process.exit(1);
  }
}

// Run the seeding function
seedFakeData();
