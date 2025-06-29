"use client";

import { useRef, useState } from "react";

import { useIsMobile } from "@/hooks/useIsMobile";
import { formatDuration } from "@/lib/format-duration";

import FocusCanvas from "./FocusCanvas";
import FocusRing from "./FocusRing";
import { ButtonPushable } from "./ui/button-pushable";

interface FocusPageProps {
  currentFocusSeconds: number;
  weeklyGoalProgress: number;
  onEndFocus: () => void;
}

export default function FocusPage({
  currentFocusSeconds,
  weeklyGoalProgress,
  onEndFocus,
}: FocusPageProps) {
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isEnding, setIsEnding] = useState(false);

  return (
    <div
      className="fixed top-0 left-0 bottom-0 right-0 bg-black flex items-center justify-center select-none"
      ref={containerRef}
    >
      {/* Canvas overlay for drawing - only on mobile */}
      {isMobile && <FocusCanvas containerRef={containerRef} />}

      {/* Text with black background for visibility */}
      {!isEnding ? (
        <div className="text-gray-500 mt-8 text-center flex flex-col items-center gap-y-4 px-6 py-4 rounded-lg z-10 pointer-events-none select-none">
          <p className="text-4xl md:text-5xl rounded-sm px-2">
            touched grass for
          </p>
          <p className="text-8xl md:text-9xl rounded-sm px-2">
            {formatDuration(currentFocusSeconds)}
          </p>
          <div className="h-2 bg-gray-500/20 w-[240px] relative rounded-sm overflow-hidden mb-6">
            <div
              className={`bg-gray-500 h-full absolute left-0`}
              style={{ width: `${weeklyGoalProgress * 100}%` }}
            />
          </div>
          <p className="text-lg md:text-2xl rounded-sm px-2 md:w-auto w-[240px]">
            if you leave this tab or lock your {isMobile ? "phone" : "device"},
            your session ends
          </p>
          <p className="text-lg md:text-2xl rounded-sm px-2 md:w-auto w-[240px]">
            your {isMobile ? "phone" : "device"} will not lock while you are on
            this screen
          </p>
          <ButtonPushable
            variant="gray"
            size="sm"
            className="pointer-events-auto"
            onClick={() => {
              if (isMobile) {
                // end slowly on mobile
                setIsEnding(true);
              } else {
                // end immediately on desktop
                onEndFocus();
              }
            }}
          >
            end
          </ButtonPushable>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-y-16 mt-20">
          <p className="text-gray-500 text-2xl text-center italic w-[200px]">
            &quot;Life&apos;s brightest pixels are painted outside&quot;
          </p>
          <FocusRing
            onComplete={onEndFocus}
            onReturn={() => setIsEnding(false)}
          />
        </div>
      )}
    </div>
  );
}
