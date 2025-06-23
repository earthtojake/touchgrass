"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const isFullScreenRef = useRef(false);
  const [isMobile, setIsMobile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Load mute preference from localStorage
  useEffect(() => {
    const savedMutePreference = localStorage.getItem("musicMuted");
    if (savedMutePreference !== null) {
      setIsMuted(JSON.parse(savedMutePreference));
    }
  }, []);

  // Apply mute state to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      // If unmuting, try to play the audio
      if (!isMuted) {
        audioRef.current.play().catch((error) => {
          console.log("Audio play failed:", error);
        });
      }
    }
  }, [isMuted]);

  // Save mute preference to localStorage
  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    localStorage.setItem("musicMuted", JSON.stringify(newMutedState));

    // Ensure audio plays when unmuting
    if (!newMutedState && audioRef.current) {
      audioRef.current.play().catch((error) => {
        console.log("Audio play failed on toggle:", error);
      });
    }
  };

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

  // Handle video loading for mobile Safari
  useEffect(() => {
    if (videoRef.current && isMobile) {
      const video = videoRef.current;

      // Force load the video on mobile
      video.load();

      // Handle video loading events
      const handleLoadedData = () => {
        console.log("Video loaded successfully on mobile");
        // Ensure video is visible after loading
        video.style.display = "block";
      };

      const handleError = (e: Event) => {
        console.error("Video loading error on mobile:", e);
      };

      const handleCanPlay = () => {
        console.log("Video can play on mobile");
        video.style.display = "block";
      };

      video.addEventListener("loadeddata", handleLoadedData);
      video.addEventListener("error", handleError);
      video.addEventListener("canplay", handleCanPlay);

      return () => {
        video.removeEventListener("loadeddata", handleLoadedData);
        video.removeEventListener("error", handleError);
        video.removeEventListener("canplay", handleCanPlay);
      };
    }
  }, [isMobile]);

  // Get the fullscreen element
  const getFullscreenElement = () => {
    // For mobile, check if video is playing and has mobile-fullscreen class
    if (isMobile && videoRef.current) {
      return (
        !videoRef.current.paused &&
        videoRef.current.classList.contains("mobile-fullscreen")
      );
    }

    const fullscreenElement =
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement;

    // Check if the fullscreen element is our video
    return fullscreenElement === videoRef.current;
  };

  // Enter fullscreen
  const startFocus = async () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    console.log("starting focus");

    try {
      /* ➊ start playback (user-gesture requirement) */
      videoElement.play();

      // Request fullscreen on the video element itself
      if (videoElement.requestFullscreen) {
        await videoElement.requestFullscreen();
      } else if ((videoElement as any).webkitRequestFullscreen) {
        await (videoElement as any).webkitRequestFullscreen();
      } else if ((videoElement as any).mozRequestFullScreen) {
        await (videoElement as any).mozRequestFullScreen();
      } else if ((videoElement as any).msRequestFullscreen) {
        await (videoElement as any).msRequestFullscreen();
      } else if ((videoElement as any).webkitEnterFullscreen) {
        await (videoElement as any).webkitEnterFullscreen();
      } else {
        throw new Error("Fullscreen not supported on this device.");
      }

      isFullScreenRef.current = true;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown fullscreen error";
      setError(`Error playing video: ${errorMessage}`);
      console.error(error);
      return; // exit early, don't play audio
    }
  };

  // Update fullscreen state
  const endFocus = () => {
    // Handle video playback based on fullscreen state change
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch (error) {
        setError(`Error pausing video: ${error}`);
        console.error(error);
      }
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const wasFullscreen = isFullScreenRef.current;

      isFullScreenRef.current = !!getFullscreenElement();

      if (wasFullscreen && !isFullScreenRef.current) {
        console.log("ending focus");
        endFocus();
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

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
  }, []);

  return (
    <div className="relative w-full h-screen min-h-screen bg-black">
      <video
        ref={videoRef}
        src="/media/loop1.mp4" /* file lives in /public/videos/   */
        poster="/media/preview1.gif" /* preview image before video plays */
        autoPlay={!isMobile}
        loop /* …and repeat forever            */
        muted
        preload="metadata" /* load just metadata for mobile performance */
        className="absolute inset-0 w-full h-full object-cover object-center [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden transition-all duration-300 [&.mobile-fullscreen]:z-20 [&.mobile-fullscreen]:bg-black" /* Full screen coverage */
        controls={false}
        playsInline={false}
      />

      {/* Hidden audio element for background music */}
      <audio
        ref={audioRef}
        src="/media/song1.mp3"
        loop
        preload="auto"
        autoPlay={!isMuted}
      />

      <button
        onClick={startFocus}
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-opacity-70 transition-all duration-200 z-10 text-lg font-semibold"
      >
        Touch Grass
      </button>

      {/* Mute Music Button */}
      <button
        onClick={toggleMute}
        className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all duration-200 z-10"
        aria-label={isMuted ? "Unmute music" : "Mute music"}
      >
        {isMuted ? (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
            />
          </svg>
        ) : (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
          </svg>
        )}
      </button>

      {/* Error popup */}
      {error && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-gray-900">Error</h3>
              </div>
            </div>
            <div className="mt-2">
              <p className="text-sm text-gray-500">{error}</p>
            </div>
            <div className="mt-4">
              <button
                onClick={() => setError(null)}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
