"use client";

import { BadgeQuestionMark, MountainSnow, Sprout, Trophy } from "lucide-react";

import TitleText from "@/components/TitleText";
import { ButtonPushable } from "@/components/ui/button-pushable";
import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { useUser } from "@/hooks/useUser";
import { formatDuration } from "@/lib/format-duration";

import TranslucentCard from "./TranslucentCard";

interface HomePageProps {
  onStartFocus: () => void;
  onOpenLeaderboard: () => void;
  onOpenFAQ: () => void;
}

export default function HomePage({
  onStartFocus,
  onOpenLeaderboard,
  onOpenFAQ,
}: HomePageProps) {
  const { user, isLoading, error } = useUser();
  // const { streak, isLoading: streakLoading, error: streakError } = useStreak();

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-col justify-center items-center h-full px-4 py-8 space-y-16 overflow-y-auto">
      {/* Title above the button */}
      <TitleText />

      {/* Focus Duration Display */}
      <div className="flex flex-col gap-4 min-w-[360px]">
        <ButtonPushable
          onClick={onStartFocus}
          variant="primary"
          size="lg"
          className="text-4xl w-full"
        >
          Start
        </ButtonPushable>

        <div className="flex gap-4">
          {/* Last Session */}
          <TranslucentCard className="flex flex-col items-center justify-center flex-1">
            <span className="text-lg">Last Session</span>
            <span className="text-2xl ">
              {isLoading
                ? "..."
                : error || !user
                ? "Error"
                : formatDuration(user.lastDuration, user.totalDuration > 0)}
            </span>
          </TranslucentCard>
          {/* Longest */}
          <TranslucentCard className="flex flex-col items-center justify-center flex-1">
            <span className="text-lg">Longest Session</span>
            <span className="text-2xl flex items-center gap-1">
              {isLoading ? (
                "..."
              ) : error || !user ? (
                "Error"
              ) : (
                <>
                  <Sprout className="w-6 h-6 text-green-600 ml-[-24px]" />
                  {formatDuration(user.longestDuration, user.totalDuration > 0)}
                </>
              )}
            </span>
          </TranslucentCard>
        </div>
        {/* Total (spans both columns) */}
        <TranslucentCard className="flex items-center justify-between w-full">
          <span className="text-2xl">Total Grass Time</span>
          <span className="text-2xl flex items-center gap-2">
            {isLoading ? (
              "..."
            ) : error || !user ? (
              "Error"
            ) : (
              <>
                {user.totalDuration >= MIN_SESSION_DURATION_SECONDS && (
                  <MountainSnow className="w-5 h-5 text-white opacity-50" />
                )}
                {formatDuration(user.totalDuration, user.totalDuration > 0)}
              </>
            )}
          </span>
        </TranslucentCard>

        {/* Streak */}
        {/* <TranslucentCard className="flex items-center justify-between w-full">
          <span className="text-2xl">Streak</span>
          <span className="text-2xl flex items-center gap-2">
            {streakLoading ? (
              "..."
            ) : streakError || streak === null || streak === undefined ? (
              "0 days"
            ) : (
              <>
                <Flame className="w-5 h-5 text-white opacity-50" />
                {streak} {streak === 1 ? "day" : "days"}
              </>
            )}
          </span>
        </TranslucentCard> */}

        {/* Username and Leaderboard Buttons - only show when authenticated and has focus time */}

        <div className="flex gap-4 items-center mt-2">
          <ButtonPushable onClick={onOpenLeaderboard} className="flex-1">
            <div className="flex items-center gap-x-2 justify-center">
              <Trophy className="w-5 h-5" />
              Leaderboard
            </div>
          </ButtonPushable>
          <ButtonPushable onClick={onOpenFAQ} className="flex-1">
            <div className="flex items-center gap-x-2 justify-center">
              <BadgeQuestionMark className="w-5 h-5" />
              Help
            </div>
          </ButtonPushable>
        </div>
      </div>
    </div>
  );
}
