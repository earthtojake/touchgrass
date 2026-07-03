"use client";

import {
  BadgeQuestionMark,
  CheckCircle,
  Sprout,
  UserCircle,
} from "lucide-react";
import { useCallback } from "react";

import TitleText from "@/components/TitleText";
import { PushButton } from "@/components/ui/push-button";
import { WEEKLY_GOAL_INTERVAL_SECONDS } from "@/configs/focus-session";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/hooks/useUser";
import { trackWeeklyGoalExtended } from "@/lib/analytics";
import { formatDuration } from "@/lib/format-duration";
import { setWeeklyGoal } from "@/lib/local-storage";

import SocialLinks from "./SocialLinks";
import TranslucentCard from "./TranslucentCard";

interface HomePageProps {
  onStartFocus: () => void;
  onOpenFAQ: () => void;
  onOpenAccount: () => void;
}

export default function HomePage({
  onStartFocus,
  onOpenFAQ,
  onOpenAccount,
}: HomePageProps) {
  const { user, update, isLoading } = useUser();

  const isMobile = useIsMobile();

  const weeklyGoalProgress =
    user && user.weeklyGoal > 0 ? user.weeklyDuration / user.weeklyGoal : 0;

  const handleExtendWeeklyGoal = useCallback(() => {
    if (user) {
      const newWeeklyGoal = user.weeklyGoal + WEEKLY_GOAL_INTERVAL_SECONDS;
      update({ weeklyGoal: newWeeklyGoal });
      setWeeklyGoal(newWeeklyGoal);
      trackWeeklyGoalExtended(newWeeklyGoal);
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

        {user && !isLoading ? (
          <>
            <div className="flex gap-4">
              {/* Last Session */}
              <TranslucentCard className="flex flex-col items-center justify-center flex-1">
                <span className="text-lg">Last Time</span>
                <span className="text-2xl ">
                  {formatDuration(user.lastDuration)}
                </span>
              </TranslucentCard>
              {/* Longest */}
              <TranslucentCard className="flex flex-col items-center justify-center flex-1">
                <span className="text-lg">Longest Time</span>
                <span className="text-2xl flex items-center gap-1">
                  <Sprout className="w-6 h-6 text-green-400 ml-[-24px]" />
                  {formatDuration(user.longestDuration)}
                </span>
              </TranslucentCard>
            </div>
            {/* Weekly Time */}
            <TranslucentCard className="flex flex-col gap-y-1 pb-2">
              <div className="flex items-center justify-between w-full">
                <span className="text-2xl">Weekly Time</span>
                <span className="flex items-end">
                  <span className="text-2xl">
                    {formatDuration(user.weeklyDuration)}
                  </span>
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
                    {formatDuration(user.weeklyGoal)}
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

        <div className="flex gap-4 items-center w-full">
          <PushButton onClick={onOpenFAQ} className="flex-1">
            <div className="flex items-center gap-x-2 justify-center">
              <BadgeQuestionMark className="w-5 h-5" />
              Help
            </div>
          </PushButton>
          <PushButton onClick={onOpenAccount}>
            <UserCircle className="w-5 h-5" />
          </PushButton>
        </div>
      </div>
      <TranslucentCard className="w-fit py-0 px-2">
        <SocialLinks />
      </TranslucentCard>
    </div>
  );
}
