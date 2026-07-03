"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import screenfull from "screenfull";

import { AccountPage } from "@/components/AccountPage";
import { FAQPage } from "@/components/FAQPage";
import FocusPage from "@/components/FocusPage";
import HomePage from "@/components/HomePage";
import VideoBackground from "@/components/VideoBackground";
import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/hooks/useUser";
import {
  trackFocusEnded,
  trackFocusStarted,
  trackWeeklyGoalCompleted,
  trackPageViewed,
} from "@/lib/analytics";
import { insertFocusSession } from "@/lib/local-storage";

export default function Home() {
  const isFocusRef = useRef(false);
  const [isFocus, setIsFocus] = useState(false);
  const fullscreenStartTimeRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [currentFocusSeconds, setCurrentFocusSeconds] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const endMethodRef = useRef<"manual" | "exit">("exit");

  const { user, update } = useUser();
  const isMobile = useIsMobile();
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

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

    trackFocusStarted(isMobileRef.current ? "mobile" : "desktop");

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

    const device = isMobileRef.current ? "mobile" : "desktop";
    trackFocusEnded(durationSecs, device, endMethodRef.current);
    endMethodRef.current = "exit"; // reset to default

    if (durationSecs < MIN_SESSION_DURATION_SECONDS) {
      return;
    }

    // store session locally
    insertFocusSession(durationSecs);

    const newWeeklyDuration = (user?.weeklyDuration ?? 0) + durationSecs;
    const weeklyGoal = user?.weeklyGoal ?? 0;
    const wasUnderGoal = (user?.weeklyDuration ?? 0) < weeklyGoal;
    const isNowOverGoal = newWeeklyDuration >= weeklyGoal;

    if (wasUnderGoal && isNowOverGoal && weeklyGoal > 0) {
      trackWeeklyGoalCompleted();
    }

    // update in-memory stats
    update({
      totalDuration: (user?.totalDuration ?? 0) + durationSecs,
      lastDuration: durationSecs,
      longestDuration: Math.max(user?.longestDuration ?? 0, durationSecs),
      weeklyDuration: newWeeklyDuration,
    });
  }, [user, update]);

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

  const [isFAQOpen, setIsFAQOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const handleOpenFAQ = useCallback(() => {
    trackPageViewed("faq");
    setIsFAQOpen(true);
  }, []);

  const handleOpenAccount = useCallback(() => {
    trackPageViewed("settings");
    setIsAccountOpen(true);
  }, []);

  const handleManualEndFocus = useCallback(() => {
    endMethodRef.current = "manual";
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
      ) : isFAQOpen ? (
        // FAQ screen
        <FAQPage onClose={() => setIsFAQOpen(false)} />
      ) : (
        // Home page screen
        <HomePage
          onStartFocus={startFocus}
          onOpenFAQ={handleOpenFAQ}
          onOpenAccount={handleOpenAccount}
        />
      )}
    </>
  );
}
