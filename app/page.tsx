"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import screenfull from "screenfull";

import { AccountPage } from "@/components/AccountPage";
import { FAQPage } from "@/components/FAQPage";
import FocusPage from "@/components/FocusPage";
import HomePage from "@/components/HomePage";
import { LeaderboardPage } from "@/components/LeaderboardPage";
import VideoBackground from "@/components/VideoBackground";
import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/hooks/useUser";
import { ensureAnonymousAuth } from "@/lib/supabase/ensure-anonymous-auth";
import { insertFocusSession } from "@/lib/supabase/insert-focus-session";
import { getStartOfLastWeek } from "@/lib/utils";

export default function Home() {
  const isFocusRef = useRef(false);
  const [isFocus, setIsFocus] = useState(false);
  const fullscreenStartTimeRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [currentFocusSeconds, setCurrentFocusSeconds] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { user, update } = useUser();

  const startFocus = useCallback(async () => {
    console.log("start focus");

    // Enable wake lock to prevent device sleep
    if ("wakeLock" in navigator) {
      try {
        const wakeLock = await navigator.wakeLock.request("screen");
        console.log("Wake Lock is active");

        // Store wake lock reference for cleanup
        wakeLockRef.current = wakeLock;
      } catch (err) {
        console.error("Wake Lock request failed:", err);
        // do not allow focus mode to start if wakelock not enabled
        return;
      }
    }

    document.body.style.backgroundColor = "#000";
    document.documentElement.style.backgroundColor = "#000";

    // make video element fullscreen
    if (screenfull.isEnabled && !screenfull.isFullscreen) {
      await screenfull.request(undefined, { navigationUI: "hide" });
    }

    // initialize focus state
    fullscreenStartTimeRef.current = Date.now();
    isFocusRef.current = true;
    setIsFocus(true);
    setCurrentFocusSeconds(0);

    // Start timer that updates every second for the first 60 seconds
    timerIntervalRef.current = setInterval(() => {
      setCurrentFocusSeconds((prev) => {
        const newSeconds = prev + 1;
        // After 60 seconds, switch to updating every 60 seconds (for minutes)
        if (newSeconds === 60) {
          // Clear the current interval and start a new one for minutes
          if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = setInterval(() => {
              setCurrentFocusSeconds((prevSeconds) => prevSeconds + 60);
            }, 60000); // 60 seconds = 60000 milliseconds
          }
        }
        return newSeconds;
      });
    }, 1000); // 1 second = 1000 milliseconds
  }, []);

  const endFocus = useCallback(async () => {
    console.log("end focus");

    document.body.style.backgroundColor = "#18320f";
    document.documentElement.style.backgroundColor = "#18320f";

    // Clear the timer interval
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    // Release wake lock
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        console.log("Wake Lock released");
      } catch (err) {
        console.error("Error releasing Wake Lock:", err);
      }
    }

    if (!fullscreenStartTimeRef.current) {
      throw new Error("No timer reference");
    }

    // Calculate duration in minutes and add to focus-duration
    const durationMs = Date.now() - fullscreenStartTimeRef.current;
    const durationSecs = Math.floor(durationMs / 1000); // Convert to seconds
    fullscreenStartTimeRef.current = null;

    if (user && durationSecs < MIN_SESSION_DURATION_SECONDS) {
      // ignore sessions less than 15 seconds after the first session
      return;
    }

    if (user) {
      // Check if this session falls within the current week
      const startOfLastWeek = getStartOfLastWeek();
      const now = new Date();
      const isThisWeek = now >= startOfLastWeek;

      // optimistically update stats
      update({
        totalDuration: (user?.totalDuration ?? 0) + durationSecs,
        lastDuration: durationSecs,
        longestDuration: Math.max(user?.longestDuration ?? 0, durationSecs),
        weeklyDuration: isThisWeek
          ? (user?.weeklyDuration ?? 0) + durationSecs
          : user?.weeklyDuration ?? 0,
      });
    }

    // sign in if not already signed in
    await ensureAnonymousAuth();

    // store stats in db
    const session = await insertFocusSession(durationSecs);
    console.log("inserted session", session);
  }, [user, update]);

  const isMobile = useIsMobile();

  // Listen for focus event changes
  useEffect(() => {
    const handleUpdateFocus = async (isFocus: boolean) => {
      const wasFocus = isFocusRef.current;

      isFocusRef.current = isFocus;
      setIsFocus(isFocus);

      if (wasFocus && !isFocus) {
        await endFocus();
      }
    };

    const handleScreenfullChange = () => {
      if (screenfull.isEnabled) {
        handleUpdateFocus(screenfull.isFullscreen);
      }
    };

    const handleExitFocus = () => {
      if (screenfull.isEnabled && screenfull.isFullscreen) {
        screenfull.exit();
      }
      handleUpdateFocus(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        handleExitFocus();
      }
    };

    // Listen for fullscreen changes
    if (screenfull.isEnabled) {
      screenfull.on("change", handleScreenfullChange);
    }

    const windowEvents = !isMobile
      ? // desktop events
        ["pagehide", "mouseup", "mouseleave", "keydown", "mousewheel"]
      : // mobile events
        ["pagehide"];

    // Listen for exit focus events
    windowEvents.forEach((event) => {
      window.addEventListener(event, handleExitFocus);
    });

    // Listen for visibility change events (e.g. device locked, tab changes)
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Listen for beforeunload events (e.g. user closes tab)
    window.onbeforeunload = handleExitFocus;

    return () => {
      if (screenfull.isEnabled) {
        screenfull.off("change", handleScreenfullChange);
      }

      // Clear timer interval on cleanup
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }

      windowEvents.forEach((event) => {
        window.removeEventListener(event, handleExitFocus);
      });

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isMobile, endFocus]);

  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isFAQOpen, setIsFAQOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const handleOpenLeaderboard = useCallback(() => {
    setIsLeaderboardOpen(true);
  }, []);

  const handleOpenFAQ = useCallback(() => {
    setIsFAQOpen(true);
  }, []);

  const handleManualEndFocus = useCallback(() => {
    isFocusRef.current = false;
    setIsFocus(false);
    endFocus();
  }, [endFocus]);

  const weeklyGoalProgress =
    user && user.weeklyGoal > 0
      ? (user.weeklyDuration + currentFocusSeconds) / user.weeklyGoal
      : 0;

  return isFocus ? (
    // Focus mode screen
    <FocusPage
      currentFocusSeconds={currentFocusSeconds}
      onEndFocus={handleManualEndFocus}
      weeklyGoalProgress={weeklyGoalProgress}
    />
  ) : (
    <>
      <VideoBackground />
      {isAccountOpen ? (
        // Account screen
        <AccountPage onClose={() => setIsAccountOpen(false)} />
      ) : isLeaderboardOpen ? (
        // Leaderboard screen
        <LeaderboardPage onClose={() => setIsLeaderboardOpen(false)} />
      ) : isFAQOpen ? (
        // FAQ screen
        <FAQPage onClose={() => setIsFAQOpen(false)} />
      ) : (
        // Home page screen
        <HomePage
          onStartFocus={startFocus}
          onOpenLeaderboard={handleOpenLeaderboard}
          onOpenFAQ={handleOpenFAQ}
          onOpenAccount={() => setIsAccountOpen(true)}
        />
      )}
    </>
  );
}
