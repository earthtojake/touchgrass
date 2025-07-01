"use client";

import "react-social-icons/x";
import "react-social-icons/substack";
import "react-social-icons/mailto";

import {
  BadgeQuestionMark,
  CheckCircle,
  CircleAlert,
  Sprout,
  Trophy,
  UserCircle,
} from "lucide-react";
import { useCallback } from "react";
import { SocialIcon } from "react-social-icons/component";

import TitleText from "@/components/TitleText";
import { PushButton } from "@/components/ui/push-button";
import {
  NUDGE_PASSWORD_SESSION_DURATION_SECONDS,
  WEEKLY_GOAL_INTERVAL_SECONDS,
} from "@/configs/focus-session";
import { LINKS } from "@/configs/links";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/hooks/useUser";
import { formatDuration } from "@/lib/format-duration";
import { setWeeklyGoal } from "@/lib/supabase/set-weekly-goal";

import TranslucentCard from "./TranslucentCard";

interface HomePageProps {
  onStartFocus: () => void;
  onOpenLeaderboard: () => void;
  onOpenFAQ: () => void;
  onOpenAccount: () => void;
}

export default function HomePage({
  onStartFocus,
  onOpenLeaderboard,
  onOpenFAQ,
  onOpenAccount,
}: HomePageProps) {
  const { user, session, update, isAuthenticated, isLoading, error } =
    useUser();

  const isMobile = useIsMobile();

  const weeklyGoalProgress =
    user && user.weeklyGoal > 0 ? user.weeklyDuration / user.weeklyGoal : 0;

  const isAnonymous = !!session?.user.is_anonymous;
  const nudgePassword =
    user &&
    session &&
    user.totalDuration >= NUDGE_PASSWORD_SESSION_DURATION_SECONDS &&
    isAnonymous;

  const handleExtendWeeklyGoal = useCallback(async () => {
    if (user) {
      const newWeeklyGoal = user.weeklyGoal + WEEKLY_GOAL_INTERVAL_SECONDS;
      update({ weeklyGoal: newWeeklyGoal });
      await setWeeklyGoal(newWeeklyGoal);
    }
  }, [user, update]);

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-col justify-center items-center h-full px-4 py-8 space-y-8 overflow-y-auto">
      {/* Title above the button */}
      <div className="flex justify-center items-center flex-col gap-y-4">
        <TitleText />
        <p className="text-3xl text-white text-center [text-stroke:1px_#18320f] [-webkit-text-stroke:1px_#18320f]">
          stop touching your {isMobile ? "phone" : "devices"},
          {isMobile ? <br /> : " "}start touching grass
        </p>
      </div>

      {/* Focus Duration Display */}
      <div className="flex flex-col gap-4 w-[360px] max-w-full">
        <PushButton
          onClick={onStartFocus}
          variant="primary"
          size="lg"
          className="w-full"
        >
          Start
        </PushButton>

        {isAuthenticated ? (
          <>
            <div className="flex gap-4">
              {/* Last Session */}
              <TranslucentCard className="flex flex-col items-center justify-center flex-1">
                <span className="text-lg">Last Time</span>
                <span className="text-2xl ">
                  {isLoading
                    ? "..."
                    : error
                    ? "Error"
                    : formatDuration(user?.lastDuration ?? 0)}
                </span>
              </TranslucentCard>
              {/* Longest */}
              <TranslucentCard className="flex flex-col items-center justify-center flex-1">
                <span className="text-lg">Longest Time</span>
                <span className="text-2xl flex items-center gap-1">
                  {isLoading ? (
                    "..."
                  ) : error ? (
                    "Error"
                  ) : (
                    <>
                      <Sprout className="w-6 h-6 text-green-400 ml-[-24px]" />
                      {formatDuration(user?.longestDuration ?? 0)}
                    </>
                  )}
                </span>
              </TranslucentCard>
            </div>
            {/* Total (spans both columns) */}
            <TranslucentCard className="flex flex-col gap-y-1 pb-2">
              <div className="flex items-center justify-between w-full">
                <span className="text-2xl">Weekly Time</span>
                <span className="flex items-end">
                  {isLoading ? (
                    <span className="text-2xl">...</span>
                  ) : error ? (
                    <span className="text-2xl">Error</span>
                  ) : (
                    <>
                      <span className="text-2xl">
                        {formatDuration(user?.weeklyDuration ?? 0)}
                      </span>
                    </>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between w-full gap-x-2">
                <div className="h-2 bg-white/20 flex-1 relative rounded-sm overflow-hidden">
                  <div
                    className={`${
                      weeklyGoalProgress >= 1 ? "bg-green-400" : "bg-white"
                    } h-full absolute left-0 transition-all duration-200 ease-in-out`}
                    style={{ width: `${weeklyGoalProgress * 100}%` }}
                  />
                </div>
                <span
                  className={`${
                    weeklyGoalProgress >= 1 ? "text-green-400" : "text-white/70"
                  } mb-0.5 flex items-center gap-x-2`}
                >
                  <span
                    className="flex items-center gap-x-1 cursor-pointer hover:text-white"
                    onClick={onOpenAccount}
                  >
                    {weeklyGoalProgress >= 1 ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : null}
                    {formatDuration(user?.weeklyGoal ?? 0)}
                  </span>
                  {weeklyGoalProgress >= 1 ? (
                    <PushButton size="sm" onClick={handleExtendWeeklyGoal}>
                      extend
                    </PushButton>
                  ) : null}
                </span>
              </div>
            </TranslucentCard>
          </>
        ) : null}

        {/* Username and Leaderboard Buttons - only show when authenticated and has focus time */}

        <div className="flex gap-4 items-center w-full">
          <PushButton onClick={onOpenLeaderboard} className="flex-1">
            <div className="flex items-center gap-x-2 justify-center">
              <Trophy className="w-5 h-5" />
              Leaderboard
            </div>
          </PushButton>
          <PushButton onClick={onOpenFAQ} className="flex-1">
            <div className="flex items-center gap-x-2 justify-center">
              <BadgeQuestionMark className="w-5 h-5" />
              Help
            </div>
          </PushButton>
          <PushButton
            onClick={onOpenAccount}
            variant={nudgePassword ? "primary" : "default"}
          >
            {nudgePassword ? (
              <CircleAlert className="w-5 h-5" />
            ) : (
              <UserCircle className="w-5 h-5" />
            )}
          </PushButton>
        </div>
      </div>
      <TranslucentCard className="flex w-fit gap-2 items-center justify-center py-0 px-2">
        <SocialIcon
          url={LINKS.X}
          target="_blank"
          network="x"
          bgColor="transparent"
          className="!w-8 !h-8 opacity-80 hover:opacity-100"
        />
        <SocialIcon
          url={LINKS.SUBSTACK}
          target="_blank"
          network="substack"
          bgColor="transparent"
          className="!w-8 !h-8 opacity-80 hover:opacity-100"
        />
        <SocialIcon
          url={LINKS.EMAIL}
          target="_blank"
          network="mailto"
          bgColor="transparent"
          className="!w-8 !h-8 opacity-80 hover:opacity-100"
        />
      </TranslucentCard>
    </div>
  );
}
