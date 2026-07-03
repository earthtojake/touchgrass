import { DEFAULT_WEEKLY_GOAL_SECONDS } from "@/configs/focus-session";
import { UserInfo } from "@/types/user.types";

import { getStartOfWeek } from "./get-start-of-week";

const STORAGE_KEY = "touchgrass-data";

interface FocusSession {
  id: number;
  duration: number;
  startTime: string;
  endTime: string;
}

interface StoredData {
  userId: string;
  weeklyGoal: number;
  sessions: FocusSession[];
}

function generateUserId(): string {
  return crypto.randomUUID();
}

function getStoredData(): StoredData {
  if (typeof window === "undefined") {
    return { userId: "", weeklyGoal: DEFAULT_WEEKLY_GOAL_SECONDS, sessions: [] };
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StoredData;
      if (parsed && typeof parsed === "object" && Array.isArray(parsed.sessions)) {
        return parsed;
      }
    } catch {
      // corrupted data — fall through and reinitialize
    }
  }

  const data: StoredData = {
    userId: generateUserId(),
    weeklyGoal: DEFAULT_WEEKLY_GOAL_SECONDS,
    sessions: [],
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function saveStoredData(data: StoredData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getUserInfo(): UserInfo {
  const data = getStoredData();
  const startOfWeek = getStartOfWeek();

  const totalDuration = data.sessions.reduce((sum, s) => sum + s.duration, 0);
  const lastSession = data.sessions[data.sessions.length - 1];
  const lastDuration = lastSession?.duration ?? 0;
  const longestDuration = data.sessions.reduce(
    (max, s) => Math.max(max, s.duration),
    0
  );
  const weeklyDuration = data.sessions
    .filter((s) => new Date(s.endTime) >= startOfWeek)
    .reduce((sum, s) => sum + s.duration, 0);

  return {
    userId: data.userId,
    totalDuration,
    lastDuration,
    longestDuration,
    weeklyDuration,
    weeklyGoal: data.weeklyGoal,
  };
}

export function insertFocusSession(durationSeconds: number): FocusSession {
  const data = getStoredData();

  const endTime = new Date().toISOString();
  const startTime = new Date(Date.now() - durationSeconds * 1000).toISOString();
  const nextId =
    data.sessions.length > 0
      ? Math.max(...data.sessions.map((s) => s.id)) + 1
      : 1;

  const session: FocusSession = {
    id: nextId,
    duration: durationSeconds,
    startTime,
    endTime,
  };

  data.sessions.push(session);
  saveStoredData(data);

  return session;
}

export function setWeeklyGoal(weeklyGoalSeconds: number): void {
  const data = getStoredData();
  data.weeklyGoal = weeklyGoalSeconds;
  saveStoredData(data);
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
}
