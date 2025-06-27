"use client";

import { MountainSnow, Sprout } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import screenfull from "screenfull";

import AudioPlayer from "@/components/AudioPlayer";
import FocusPage from "@/components/FocusPage";
import TitleText from "@/components/TitleText";
import { Button } from "@/components/ui/button";
import { ButtonPushable } from "@/components/ui/button-pushable";
import UsernameDialog from "@/components/UsernameDialog";
import VideoBackground from "@/components/VideoBackground";
import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/hooks/useUser";
import { formatDuration } from "@/lib/format-duration";
import { ensureAnonymousAuth } from "@/lib/supabase/ensure-anonymous-auth";
import { insertFocusSession } from "@/lib/supabase/insert-focus-session";

export default function Home() {
  const isFocusRef = useRef(false);
  const [isFocus, setIsFocus] = useState(false);
  const fullscreenStartTimeRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [currentFocusSeconds, setCurrentFocusSeconds] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);
  const router = useRouter();

  const { user, isAuthenticated, isLoading, error, update } = useUser();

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

    if (!user) {
      throw new Error("Not ready to end focus");
    }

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

    // optimistically update stats
    update({
      totalDuration: user.totalDuration + durationSecs,
      lastDuration: durationSecs,
      longestDuration: Math.max(user.longestDuration, durationSecs),
    });

    if (durationSecs < MIN_SESSION_DURATION_SECONDS) {
      // ignore sessions less than 60 seconds
      return;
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

  return isFocus ? (
    // Focus mode screen
    <FocusPage currentFocusSeconds={currentFocusSeconds} />
  ) : (
    <>
      <VideoBackground />
      <AudioPlayer />
      <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-col justify-center items-center gap-y-8 px-4 py-8">
        {/* Title above the button */}
        <TitleText className="mb-8" />

        <ButtonPushable onClick={startFocus} className="text-4xl min-w-[360px]">
          Start
        </ButtonPushable>

        {/* Focus Duration Display */}
        <div className="flex flex-col gap-4 min-w-[360px]">
          <div className="flex gap-4">
            {/* Last Session */}
            <div className="bg-[#18320f]/30 border-[#18320f] border-2 backdrop-blur-sm text-white p-2 rounded-lg flex flex-col items-center justify-center flex-1">
              <span className="text-lg">Last Session</span>
              <span className="text-2xl ">
                {isLoading
                  ? "..."
                  : error || !user
                  ? "Error"
                  : formatDuration(user.lastDuration, user.totalDuration > 0)}
              </span>
            </div>
            {/* Longest */}
            <div className="bg-[#18320f]/30 border-[#18320f] border-2 backdrop-blur-sm text-white p-2 rounded-lg flex flex-col items-center justify-center flex-1">
              <span className="text-lg">Longest Session</span>
              <span className="text-2xl flex items-center gap-1">
                {isLoading ? (
                  "..."
                ) : error || !user ? (
                  "Error"
                ) : (
                  <>
                    <Sprout className="w-6 h-6 text-green-600 ml-[-24px]" />
                    {formatDuration(
                      user.longestDuration,
                      user.totalDuration > 0
                    )}
                  </>
                )}
              </span>
            </div>
          </div>
          {/* Total (spans both columns) */}
          <div className="bg-[#18320f]/30 border-[#18320f] border-2 backdrop-blur-sm text-white py-2 px-4 rounded-lg flex items-center justify-between col-span-2">
            <span className="text-2xl">Total Time</span>
            <span className="text-2xl flex items-center gap-2">
              {isLoading ? (
                "..."
              ) : error || !user ? (
                "Error"
              ) : (
                <>
                  <MountainSnow className="w-5 h-5 text-gray-300" />
                  {formatDuration(user.totalDuration, user.totalDuration > 0)}
                </>
              )}
            </span>
          </div>
        </div>

        {/* Username and Leaderboard Buttons - only show when authenticated and has focus time */}

        <div className="absolute bottom-8 flex gap-2 z-10 justify-center w-full">
          {isAuthenticated &&
            user &&
            user.totalDuration >= MIN_SESSION_DURATION_SECONDS && (
              <Button onClick={() => setIsUsernameDialogOpen(true)} size="lg">
                {user.username ? user.username : "Join Leaderboard"}
              </Button>
            )}
          <Button onClick={() => router.push("/leaderboard")} size="lg">
            View Leaderboard
          </Button>
        </div>
      </div>

      {/* Username Dialog */}
      <UsernameDialog
        isOpen={isUsernameDialogOpen}
        onClose={() => setIsUsernameDialogOpen(false)}
        onSuccess={() => {
          // You can add any success handling here if needed
          console.log("Username set successfully");
        }}
      />
    </>
  );
}
