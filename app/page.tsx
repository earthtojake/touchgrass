"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check if fullscreen is supported
  const isFullscreenSupported = () => {
    return (
      document.fullscreenEnabled ||
      (document as any).webkitFullscreenEnabled ||
      (document as any).mozFullScreenEnabled ||
      (document as any).msFullscreenEnabled
    );
  };

  // Get the fullscreen element
  const getFullscreenElement = () => {
    return (
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );
  };

  // Enter fullscreen
  const enterFullscreen = async () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    try {
      if (videoElement.requestFullscreen) {
        await videoElement.requestFullscreen();
      } else if ((videoElement as any).webkitRequestFullscreen) {
        await (videoElement as any).webkitRequestFullscreen();
      } else if ((videoElement as any).mozRequestFullScreen) {
        await (videoElement as any).mozRequestFullScreen();
      } else if ((videoElement as any).msRequestFullscreen) {
        await (videoElement as any).msRequestFullscreen();
      }
    } catch (error) {
      console.error("Error entering fullscreen:", error);
    }
  };

  // Exit fullscreen
  const exitFullscreen = async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      }
    } catch (error) {
      console.error("Error exiting fullscreen:", error);
    }
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  };

  // Update fullscreen state
  const updateFullscreenState = () => {
    const wasFullscreen = isFullscreen;
    const newFullscreenState = !!getFullscreenElement();
    setIsFullscreen(newFullscreenState);

    // Handle video playback based on fullscreen state change
    if (videoRef.current) {
      if (newFullscreenState && !wasFullscreen) {
        // Entering fullscreen - start playing video
        videoRef.current.play().catch((error) => {
          console.error("Error playing video:", error);
        });
      } else if (!newFullscreenState && wasFullscreen) {
        // Exiting fullscreen - pause video
        videoRef.current.pause();
      }
    }

    // Handle audio based on fullscreen state change
    if (audioRef.current) {
      if (newFullscreenState && !wasFullscreen) {
        // Entering fullscreen - start playing audio
        audioRef.current.volume = 0.5; // Set volume to 50%
        audioRef.current.loop = true; // Loop the song
        audioRef.current.play().catch((error) => {
          console.error("Error playing audio:", error);
        });
      } else if (!newFullscreenState && wasFullscreen) {
        // Exiting fullscreen - stop audio
        audioRef.current.pause();
        audioRef.current.currentTime = 0; // Reset to beginning
      }
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      updateFullscreenState();
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    // Initial check
    updateFullscreenState();

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, [isFullscreen]);

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        src="/media/loop1.mp4" /* file lives in /public/videos/   */
        loop /* …and repeat forever            */
        muted
        playsInline /* keeps iOS Safari inline         */
        preload="auto" /* or "metadata" to save bytes     */
        className="h-full w-full object-cover [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden" /* Tailwind—optional */
        controls={false}
      />

      {/* Hidden audio element for background music */}
      <audio ref={audioRef} src="/media/song1.mp3" preload="auto" />

      {/* Fullscreen toggle button - only show on desktop */}
      {typeof window !== "undefined" &&
        window.innerWidth > 768 &&
        isFullscreenSupported() && (
          <button
            onClick={toggleFullscreen}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-opacity-70 transition-all duration-200 z-10 text-lg font-semibold"
          >
            Touch Grass
          </button>
        )}

      {/* Fullscreen status indicator */}
      {typeof window !== "undefined" && window.innerWidth > 768 && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm z-10">
          {isFullscreen ? "Fullscreen" : "Windowed"}
        </div>
      )}
    </div>
  );
}
