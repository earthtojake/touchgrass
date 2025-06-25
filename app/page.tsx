"use client";

import { closePip } from "@/lib/close-pip";
import { formatDuration } from "@/lib/format-duration";
import { useState, useEffect, useRef } from "react";
import screenfull from "screenfull";
import { useLocalStorage } from "usehooks-ts";

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const isFsRef = useRef(false);
  const [isFs, setIsFs] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenStartTimeRef = useRef<number | null>(null);

  const [focusDuration, setFocusDuration] = useLocalStorage(
    "touchgrass-total-duration",
    0
  );
  const [lastSessionDuration, setLastSessionDuration] = useState(0);
  const [longestSessionDuration, setLongestSessionDuration] = useLocalStorage(
    "touchgrass-longest-duration",
    0
  );

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      const userAgent =
        navigator.userAgent || navigator.vendor || (window as any).opera;
      const isIOS = /iPad|iPhone|iPod/.test(userAgent);
      const isAndroid = /Android/.test(userAgent);
      setIsMobile(isIOS || isAndroid);
    };

    checkMobile();
  }, []);

  // Enter fullscreen
  const startFocus = async () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    console.log("starting focus");

    // on safari, video element should auto-fullscreen
    videoElement.play();

    // make video element fullscreen
    if (screenfull.isEnabled && !screenfull.isFullscreen) {
      await screenfull.request(videoElement, { navigationUI: "hide" });
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleUpdateFs = (isFs: boolean) => {
      const wasFs = isFsRef.current;

      isFsRef.current = isFs;
      setIsFs(isFs);

      if (wasFs && !isFs) {
        console.log("exited fullscreen");
        // Calculate duration and add to focus-duration
        if (fullscreenStartTimeRef.current) {
          const duration = Date.now() - fullscreenStartTimeRef.current;
          setFocusDuration((prev) => prev + duration);
          setLastSessionDuration(duration);
          setLongestSessionDuration((prev) => Math.max(prev, duration));
          fullscreenStartTimeRef.current = null;
          console.log(
            `Added ${duration} seconds to focus duration. Total: ${
              focusDuration + duration
            }`
          );
        }
      } else if (!wasFs && isFs) {
        console.log("entered fullscreen");
        // Record start time
        fullscreenStartTimeRef.current = Date.now();
      }
    };

    const handleEndFs = () => handleUpdateFs(false);
    const handleStartFs = () => handleUpdateFs(true);

    const handleUpdateFsStateWithScreenfull = () => {
      if (screenfull.isEnabled) {
        handleUpdateFs(screenfull.isFullscreen);
      }
    };

    const handleEnterPip = async () => {
      console.log("enterpictureinpicture");

      video.pause();
      await closePip(video);

      handleEndFs();
    };

    const handleEndPip = async () => {
      console.log("exitpictureinpicture");
    };

    const handleWebkitPresentationModeChanged = async (e: Event) => {
      const mode = (e.target as any).webkitPresentationMode; // 'inline' | 'picture-in-picture' | 'fullscreen'
      console.log("webkitPresentationModeChanged", mode);
      if (mode === "picture-in-picture" || mode === "inline") {
        // Exited fullscreen

        video.pause();
        if (mode === "picture-in-picture") {
          await closePip(video);
        }
      }

      handleUpdateFs(mode === "fullscreen");
    };

    if (screenfull.isEnabled) {
      screenfull.on("change", handleUpdateFsStateWithScreenfull);
    } else {
      video.addEventListener("webkitbeginfullscreen", handleStartFs);
      video.addEventListener("webkitendfullscreen", handleEndFs);
    }

    video.addEventListener("enterpictureinpicture", handleEnterPip);
    video.addEventListener("leavepictureinpicture", handleEndPip);
    video.addEventListener(
      "webkitpresentationmodechanged",
      handleWebkitPresentationModeChanged
    );

    const handleMouseMoveOrKeyboardPress = () => {
      console.log("mouse move or keyboard press");
      if (screenfull.isEnabled && screenfull.isFullscreen) {
        screenfull.exit();
      }
      handleEndFs();
    };

    window.addEventListener("pointermove", handleMouseMoveOrKeyboardPress);
    window.addEventListener("keydown", handleMouseMoveOrKeyboardPress);
    window.addEventListener("mousewheel", handleMouseMoveOrKeyboardPress);

    return () => {
      if (screenfull.isEnabled) {
        screenfull.off("change", handleUpdateFsStateWithScreenfull);
      } else {
        video.removeEventListener("webkitbeginfullscreen", handleStartFs);
        video.removeEventListener("webkitendfullscreen", handleEndFs);
      }

      video.removeEventListener("enterpictureinpicture", handleEnterPip);
      video.removeEventListener("leavepictureinpicture", handleEndPip);
      video.removeEventListener(
        "webkitpresentationmodechanged",
        handleWebkitPresentationModeChanged
      );

      window.removeEventListener("pointermove", handleMouseMoveOrKeyboardPress);
      window.removeEventListener("keydown", handleMouseMoveOrKeyboardPress);
      window.removeEventListener("mousewheel", handleMouseMoveOrKeyboardPress);
    };
  }, []);

  return (
    <div className="relative w-full h-screen min-h-screen bg-[#2b4927]">
      <video
        ref={videoRef}
        src="/media/loop1.mp4" /* file lives in /public/videos/   */
        autoPlay
        loop /* …and repeat forever            */
        muted
        preload="metadata" /* load just metadata for mobile performance */
        className="absolute inset-0 w-full h-full object-cover object-center [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden transition-all duration-300 [&.mobile-fullscreen]:z-20 [&.mobile-fullscreen]:bg-black" /* Full screen coverage */
        playsInline={false}
      />

      {/* Mobile Preview Image Overlay */}
      {isMobile && (
        <div className="absolute inset-0 w-full h-full">
          <img
            src="/media/preview1.gif"
            alt="Preview"
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}

      <div className="absolute top-2 right-2 text-white text-sm">
        {isFs ? "Fullscreen" : "Window"}
      </div>

      {/* Hidden audio element for background music */}
      {/* <audio
        ref={audioRef}
        src="/media/song1.mp3"
        loop
        preload="auto"
        autoPlay={!isMuted}
      /> */}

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
          <span>{formatDuration(lastSessionDuration)}</span>
        </div>
        <div className="flex items-center justify-between w-full gap-x-8">
          <span className="font-bold">Longest&nbsp;</span>
          <span>{formatDuration(longestSessionDuration)}</span>
        </div>
        <div className="flex items-center justify-between w-full gap-x-8">
          <span className="font-bold">Total&nbsp;</span>
          <span>{formatDuration(focusDuration)}</span>
        </div>
      </div>
    </div>
  );
}
