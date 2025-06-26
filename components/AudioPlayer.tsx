"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalStorage } from "usehooks-ts";

export default function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);

  // Audio state management
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [userPrefersAutoplay, setUserPrefersAutoplay] = useLocalStorage(
    "touchgrass-autoplay-audio",
    true
  );

  // Audio control functions
  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio
      .play()
      .then(() => {
        setIsAudioPlaying(true);
        setUserPrefersAutoplay(true);
      })
      .catch((error) => {
        console.log("Audio play failed:", error);
        setUserPrefersAutoplay(false);
      });
  }, [setUserPrefersAutoplay]);

  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    setIsAudioPlaying(false);
    setUserPrefersAutoplay(false);
  };

  const toggleAudio = () => {
    if (isAudioPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  useEffect(() => {
    // play audio on mount
    if (userPrefersAutoplay && !isAudioPlaying) {
      console.log("autoplaying audio");
      playAudio();
    }
  }, [userPrefersAutoplay, isAudioPlaying, playAudio]);

  // Check if autoplay worked and update state accordingly
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Also listen for play/pause events
    const handlePlay = () => setIsAudioPlaying(true);
    const handlePause = () => setIsAudioPlaying(false);

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, []);

  return (
    <>
      {/* Hidden audio element for background music */}
      <audio
        ref={audioRef}
        src="/media/song1.mp3"
        loop
        preload="auto"
        autoPlay={userPrefersAutoplay}
      />

      {/* Audio Control Button */}
      <button
        onClick={toggleAudio}
        className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all duration-200 z-10"
      >
        {!isAudioPlaying ? (
          <VolumeX className="w-6 h-6" />
        ) : (
          <Volume2 className="w-6 h-6" />
        )}
      </button>
    </>
  );
}
