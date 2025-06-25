"use client";

import { useIsMobile } from "@/hooks/useIsMobile";
import { closePip } from "@/lib/close-pip";
import { formatDuration } from "@/lib/format-duration";
import AudioPlayer from "@/components/AudioPlayer";
import { useState, useEffect, useRef } from "react";
import screenfull from "screenfull";
import { useLocalStorage } from "usehooks-ts";
import Image from "next/image";
import VideoBackground from "@/components/VideoBackground";

export default function Home() {
  const isFocusRef = useRef(false);
  const [isFocus, setIsFocus] = useState(false);
  const fullscreenStartTimeRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [currentFocusSeconds, setCurrentFocusSeconds] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [totalFocusDuration, setTotalFocusDuration] = useLocalStorage(
    "touchgrass-total-focus",
    0
  );
  const [lastFocusDuration, setLastFocusDuration] = useState(0);
  const [longestFocusDuration, setLongestFocusDuration] = useLocalStorage(
    "touchgrass-longest-focus",
    0
  );

  // Enter fullscreen
  const startFocus = async () => {
    console.log("enter focus");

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

    // iOS Safari navigation hiding
    if (
      navigator.userAgent.includes("iPhone") ||
      navigator.userAgent.includes("iPad")
    ) {
      // Hide navigation bar on iOS Safari
      if (document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen();
        } catch (err) {
          console.log(
            "iOS fullscreen request failed, continuing with normal flow"
          );
        }
      }

      // Add CSS to hide navigation elements
      document.body.style.position = "fixed";
      document.body.style.top = "0";
      document.body.style.left = "0";
      document.body.style.width = "100%";
      document.body.style.height = "100%";
      document.body.style.overflow = "hidden";
    }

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
  };

  const isMobile = useIsMobile();

  // Listen for focus event changes
  useEffect(() => {
    const handleUpdateFocus = async (isFocus: boolean) => {
      const wasFocus = isFocusRef.current;

      isFocusRef.current = isFocus;
      setIsFocus(isFocus);

      if (wasFocus && !isFocus) {
        console.log("exited focus");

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

        // Restore iOS Safari navigation
        if (
          navigator.userAgent.includes("iPhone") ||
          navigator.userAgent.includes("iPad")
        ) {
          // Exit fullscreen if active
          if (document.fullscreenElement) {
            try {
              await document.exitFullscreen();
            } catch (err) {
              console.log("iOS fullscreen exit failed");
            }
          }

          // Restore normal body styles
          document.body.style.position = "";
          document.body.style.top = "";
          document.body.style.left = "";
          document.body.style.width = "";
          document.body.style.height = "";
          document.body.style.overflow = "";
        }

        // Calculate duration in minutes and add to focus-duration
        if (fullscreenStartTimeRef.current) {
          const durationMs = Date.now() - fullscreenStartTimeRef.current;
          const durationSecs = Math.floor(durationMs / 1000); // Convert to seconds
          setLastFocusDuration(durationSecs);
          setTotalFocusDuration((totalSecs) => totalSecs + durationSecs);
          setLongestFocusDuration((longestSecs) =>
            Math.max(longestSecs, durationSecs)
          );
          fullscreenStartTimeRef.current = null;
        }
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
  }, [isMobile]);

  return (
    <div className="relative w-full h-screen min-h-screen bg-[#2b4927] overflow-hidden">
      {isFocus ? (
        // Focus mode screen
        <div className="w-full h-full bg-black flex items-center justify-center">
          <div className="text-gray-800 font-semibold text-center flex flex-col items-center gap-y-4">
            <span className="text-2xl md:text-4xl">touched grass for</span>
            <span className="text-5xl md:text-8xl">
              {formatDuration(currentFocusSeconds, currentFocusSeconds >= 60)}
            </span>
            <span>do not exit this tab or lock your device</span>
          </div>
        </div>
      ) : (
        // Normal content
        <>
          <VideoBackground />
          <AudioPlayer />

          <button
            onClick={startFocus}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-opacity-70 transition-all duration-200 z-10 text-lg font-semibold"
          >
            Touch Grass
          </button>

          {/* Focus Duration Display */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 translate-y-16 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg z-10 text-sm space-y-1">
            <div className="flex items-center justify-between w-full gap-x-8">
              <span className="font-bold">Last&nbsp;</span>
              <span>{formatDuration(lastFocusDuration)}</span>
            </div>
            <div className="flex items-center justify-between w-full gap-x-8">
              <span className="font-bold">Longest&nbsp;</span>
              <span>{formatDuration(longestFocusDuration)}</span>
            </div>
            <div className="flex items-center justify-between w-full gap-x-8">
              <span className="font-bold">Total&nbsp;</span>
              <span>{formatDuration(totalFocusDuration)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
