"use client";

import { useMemo, useRef } from "react";

import { GenericPage } from "@/components/GenericPage";
import {
  MAX_WEEKLY_GOAL_SECONDS,
  MIN_WEEKLY_GOAL_SECONDS,
  WEEKLY_GOAL_INTERVAL_SECONDS,
} from "@/configs/focus-session";
import { useUser } from "@/hooks/useUser";
import { trackWeeklyGoalChanged } from "@/lib/analytics";
import { formatDuration } from "@/lib/format-duration";
import { setWeeklyGoal } from "@/lib/local-storage";

import { Slider } from "./ui/slider";

export function AccountPage({ onClose }: { onClose: () => void }) {
  const { user, update } = useUser();

  const weeklyGoalValue = useMemo(
    () => [user?.weeklyGoal ?? 0],
    [user?.weeklyGoal]
  );

  const setWeeklyGoalTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  return (
    <GenericPage
      title="Settings"
      onClose={onClose}
      width={450}
      height={250}
      className="space-y-6"
    >
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex-shrink">
          <p className="text-xl">Weekly goal</p>
          <p className="text-sm text-gray-400">resets on monday</p>
        </div>
        <div className="flex-grow flex items-center justify-end gap-x-4">
          <p className="text-xl">
            {formatDuration(user?.weeklyGoal ?? 0)}
          </p>
          <Slider
            className="flex-1 max-w-[200px]"
            value={weeklyGoalValue}
            min={MIN_WEEKLY_GOAL_SECONDS}
            max={MAX_WEEKLY_GOAL_SECONDS}
            step={WEEKLY_GOAL_INTERVAL_SECONDS}
            onValueChange={(value) => {
              const val = value[0];
              if (val) {
                update({ weeklyGoal: val });
                if (setWeeklyGoalTimeoutRef.current) {
                  clearTimeout(setWeeklyGoalTimeoutRef.current);
                }
                setWeeklyGoalTimeoutRef.current = setTimeout(() => {
                  setWeeklyGoal(val);
                  trackWeeklyGoalChanged(val);
                  setWeeklyGoalTimeoutRef.current = null;
                }, 1000);
              }
            }}
          />
        </div>
      </div>
    </GenericPage>
  );
}
