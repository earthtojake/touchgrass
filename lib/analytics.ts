import { track } from "@vercel/analytics";

export function trackFocusStarted(device: "mobile" | "desktop") {
  track("focus_started", { device });
}

export function trackFocusEnded(
  durationSeconds: number,
  device: "mobile" | "desktop",
  endMethod: "manual" | "exit"
) {
  track("focus_ended", {
    duration_seconds: durationSeconds,
    duration_bucket: getDurationBucket(durationSeconds),
    device,
    end_method: endMethod,
  });
}

export function trackWeeklyGoalCompleted() {
  track("weekly_goal_completed");
}

export function trackWeeklyGoalChanged(goalSeconds: number) {
  track("weekly_goal_changed", {
    goal_minutes: Math.round(goalSeconds / 60),
  });
}

export function trackWeeklyGoalExtended(goalSeconds: number) {
  track("weekly_goal_extended", {
    new_goal_minutes: Math.round(goalSeconds / 60),
  });
}

export function trackPageViewed(page: "home" | "faq" | "settings") {
  track("page_viewed", { page });
}

export function trackFaqItemOpened(question: string) {
  track("faq_item_opened", { question });
}

export function trackSocialLinkClicked() {
  track("social_link_clicked");
}

function getDurationBucket(seconds: number): string {
  if (seconds < 60) return "<1m";
  if (seconds < 300) return "1-5m";
  if (seconds < 900) return "5-15m";
  if (seconds < 1800) return "15-30m";
  if (seconds < 3600) return "30-60m";
  return "60m+";
}
