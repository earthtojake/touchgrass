"use client";

import { useIsMobile } from "@/hooks/useIsMobile";
import Image from "next/image";
import { useState } from "react";

export default function VideoBackground() {
  const isMobile = useIsMobile();
  const [gifLoaded, setGifLoaded] = useState(false);

  return (
    <>
      {isMobile ? (
        <>
          {/* Show preview image while GIF loads */}
          {!gifLoaded && (
            <Image
              src="/media/preview1.png"
              alt="background preview"
              className="absolute inset-0 w-full h-full object-cover object-center"
              width={1000}
              height={1000}
            />
          )}

          {/* GIF that shows when loaded */}
          <Image
            src="/media/loop1.gif"
            alt="background loop"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
              gifLoaded ? "opacity-100" : "opacity-0"
            }`}
            width={1000}
            height={1000}
            onLoad={() => setGifLoaded(true)}
          />
        </>
      ) : (
        <video
          src="/media/loop1.mp4"
          poster="/media/preview1.png"
          autoPlay
          loop
          muted
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover object-center [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden transition-all duration-300"
          playsInline={false}
          controls={false}
        />
      )}
    </>
  );
}
