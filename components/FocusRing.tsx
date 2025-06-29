"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface FocusRingProps {
  onComplete: () => void;
  onReturn: () => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function FocusRing({
  onComplete,
  onReturn,
  size = "md",
  className,
}: FocusRingProps) {
  const [progress, setProgress] = useState(25);

  // Size configurations
  const sizeConfig = {
    sm: { width: 80, height: 80, strokeWidth: 6 },
    md: { width: 120, height: 120, strokeWidth: 8 },
    lg: { width: 160, height: 160, strokeWidth: 10 },
  };

  const config = sizeConfig[size];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Calculate stroke color based on progress
  const getStrokeColor = (progress: number) => {
    if (progress <= 0) return "#6a7282"; // Gray at 0%
    if (progress >= 100) return "#ef4444"; // Red at 100%

    // Interpolate between gray (#6a7282) and red (#ef4444)
    const gray = [106, 114, 130]; // RGB for #6a7282
    const red = [239, 68, 68]; // RGB for #ef4444

    const ratio = progress / 100;
    const r = Math.round(gray[0] + (red[0] - gray[0]) * ratio);
    const g = Math.round(gray[1] + (red[1] - gray[1]) * ratio);
    const b = Math.round(gray[2] + (red[2] - gray[2]) * ratio);

    return `rgb(${r}, ${g}, ${b})`;
  };

  const handleClick = () => {
    if (progress < 100) {
      const newProgress = Math.min(100, progress + 10);
      setProgress(newProgress);

      if (newProgress === 100) {
        onComplete();
      }
    }
  };

  // Timer effect - lose 10% every second when active
  useEffect(() => {
    if (progress <= 0) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const newProgress = Math.max(0, prev - 1);
        if (newProgress === 0) {
          onReturn();
        }
        return newProgress;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [progress, onReturn]);

  return (
    <div
      className={cn(
        "relative cursor-pointer select-none transition-transform active:scale-95",
        className
      )}
      onClick={handleClick}
    >
      <svg
        width={config.width}
        height={config.height}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={config.width / 2}
          cy={config.height / 2}
          r={radius}
          stroke="#6a7282"
          strokeWidth={config.strokeWidth}
          fill="transparent"
          className="opacity-50"
        />
        {/* Progress circle */}
        <circle
          cx={config.width / 2}
          cy={config.height / 2}
          r={radius}
          stroke={getStrokeColor(progress)}
          strokeWidth={config.strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-out"
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-gray-400">
          Tap circle
          <br />
          to end
        </div>
      </div>
    </div>
  );
}
