"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalStorage } from "usehooks-ts";

import { ButtonPushable } from "./ui/button-pushable";

export default function AudioPlayerButton({
  className,
}: {
  className?: string;
}) {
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
      <ButtonPushable onClick={toggleAudio} className={className}>
        {!isAudioPlaying ? (
          <VolumeX className="w-6 h-6" />
        ) : (
          <Volume2 className="w-6 h-6" />
        )}
      </ButtonPushable>
    </>
  );
}
