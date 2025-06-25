"use client";

import { formatDuration } from "@/lib/format-duration";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useRef } from "react";
import FocusCanvas from "./FocusCanvas";

interface FocusPageProps {
  currentFocusSeconds: number;
}

export default function FocusPage({ currentFocusSeconds }: FocusPageProps) {
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="w-full h-full bg-black flex items-center justify-center relative"
      ref={containerRef}
    >
      {/* Canvas overlay for drawing - only on mobile */}
      {isMobile && <FocusCanvas containerRef={containerRef} />}

      {/* Text with black background for visibility */}
      <div className="text-gray-500 font-semibold text-center flex flex-col items-center gap-y-4 px-6 py-4 rounded-lg z-10 pointer-events-none">
        <p className="text-2xl md:text-4xl rounded-sm px-2">
          touched grass for
        </p>
        <p className="text-5xl md:text-8xl rounded-sm px-2">
          {formatDuration(currentFocusSeconds, currentFocusSeconds >= 60)}
        </p>
        <p className="rounded-sm px-2">
          keep this tab open and your device unlocked
        </p>
      </div>
    </div>
  );
}
