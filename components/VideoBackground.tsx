"use client";

import Image from "next/image";
import { useState } from "react";

import { useIsMobile } from "@/hooks/useIsMobile";

export default function VideoBackground() {
  const isMobile = useIsMobile();
  const [gifLoaded, setGifLoaded] = useState(false);

  return (
    <>
      {isMobile ? (
        <div className="fixed inset-0 top-0 h-full w-full overflow-x-auto overflow-y-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {/* Show preview image while GIF loads */}
          {!gifLoaded && (
            <Image
              src="/media/preview1.png"
              alt="background preview"
              className="h-full w-auto min-w-[150vw] object-cover object-center"
              width={800}
              height={450}
            />
          )}

          {/* GIF that shows when loaded */}
          <Image
            src="/media/loop1.gif"
            alt="background loop"
            className={`h-full w-auto min-w-[150vw] object-cover object-center transition-opacity duration-300 ${
              gifLoaded ? "opacity-100" : "opacity-0"
            }`}
            width={800}
            height={450}
            onLoad={() => setGifLoaded(true)}
          />
        </div>
      ) : (
        <video
          src="/media/loop1.mp4"
          poster="/media/preview1.png"
          autoPlay
          loop
          muted
          preload="metadata"
          className="fixed inset-0 top-0 bottom-0 h-full w-full object-cover object-center [&::-webkit-media-controls]:!hidden [&::-webkit-media-controls-panel]:!hidden [&::-webkit-media-controls-play-button]:!hidden [&::-webkit-media-controls-start-playback-button]:!hidden transition-all duration-300"
          playsInline={false}
          controls={false}
        />
      )}
    </>
  );
}
