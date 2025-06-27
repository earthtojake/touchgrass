"use client";

import { useRef } from "react";

import { useIsMobile } from "@/hooks/useIsMobile";
import { formatDuration } from "@/lib/format-duration";

import FocusCanvas from "./FocusCanvas";

interface FocusPageProps {
  currentFocusSeconds: number;
}

export default function FocusPage({ currentFocusSeconds }: FocusPageProps) {
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="fixed top-0 left-0 bottom-0 right-0 bg-black flex items-center justify-center select-none"
      ref={containerRef}
    >
      {/* Canvas overlay for drawing - only on mobile */}
      {isMobile && <FocusCanvas containerRef={containerRef} />}

      {/* Text with black background for visibility */}
      <div className="text-gray-500 text-center flex flex-col items-center gap-y-4 px-6 py-4 rounded-lg z-10 pointer-events-none select-none">
        <p className="text-4xl md:text-5xl rounded-sm px-2">
          touched grass for
        </p>
        <p className="text-8xl md:text-9xl rounded-sm px-2">
          {formatDuration(currentFocusSeconds, true)}
        </p>
        {/* <div className="flex flex-col items-center"> */}
        <p className="text-lg md:text-2xl rounded-sm px-2 md:w-auto w-[240px]">
          if you leave this tab or lock your {isMobile ? "phone" : "device"},
          your session ends
        </p>
        <p className="text-lg md:text-2xl rounded-sm px-2 md:w-auto w-[240px]">
          your {isMobile ? "phone" : "device"} will not lock while you are on
          this screen
        </p>
        {/* </div> */}
      </div>
    </div>
  );
}
