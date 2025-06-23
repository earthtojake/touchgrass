"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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
  const enterFullscreen = async () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    try {
      // Request fullscreen on the video element itself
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
      const errorMessage =
        error instanceof Error ? error.message : "Unknown fullscreen error";
      setError(`Failed to enter fullscreen: ${errorMessage}`);
      console.error(error);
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
      const errorMessage =
        error instanceof Error ? error.message : "Unknown fullscreen error";
      setError(`Failed to exit fullscreen: ${errorMessage}`);
      console.error(error);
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
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Unknown video playback error";
          setError(`Failed to play video: ${errorMessage}`);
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
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Unknown audio playback error";
          setError(`Failed to play audio: ${errorMessage}`);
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
    <div className="relative w-full h-screen min-h-screen bg-black">
      <video
        ref={videoRef}
        src="/media/loop1.mp4" /* file lives in /public/videos/   */
        poster="/media/preview1.png" /* preview image before video plays */
        loop /* …and repeat forever            */
        muted
        playsInline /* keeps iOS Safari inline         */
        preload="metadata" /* load just metadata for mobile performance */
        className="absolute inset-0 w-full h-full object-cover object-center [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden transition-all duration-300 [&.mobile-fullscreen]:z-20 [&.mobile-fullscreen]:bg-black" /* Full screen coverage */
        controls={false}
        webkit-playsinline="true"
        x5-playsinline="true"
        x5-video-player-type="h5"
        x5-video-player-fullscreen="true"
      />

      {/* Hidden audio element for background music */}
      <audio ref={audioRef} src="/media/song1.mp3" preload="auto" />

      {/* Fullscreen toggle button - only show on desktop */}
      {typeof window !== "undefined" && (
        <button
          onClick={toggleFullscreen}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-opacity-70 transition-all duration-200 z-10 text-lg font-semibold"
        >
          Touch Grass
        </button>
      )}

      {/* Fullscreen status indicator */}
      {typeof window !== "undefined" && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm z-10">
          {isFullscreen ? "Fullscreen" : "Windowed"}
        </div>
      )}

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
