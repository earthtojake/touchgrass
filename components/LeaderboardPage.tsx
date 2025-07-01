"use client";

import { useState } from "react";
import { useLocalStorage } from "usehooks-ts";

import { LeaderboardTypeSelect } from "@/components/LeaderboardTypeSelect";
import { PushButton } from "@/components/ui/push-button";
import { useGlobalDuration } from "@/hooks/useGlobalDuration";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useUser } from "@/hooks/useUser";
import { formatDuration } from "@/lib/format-duration";
import {
  LeaderboardTimeframe,
  LeaderboardType,
} from "@/lib/supabase/fetch-leaderboard";
import { setIsPublic } from "@/lib/supabase/set-is-public";

import { GenericPage } from "./GenericPage";
import { LeaderboardTable } from "./LeaderboardTable";
import { LeaderboardTimeframeSelector } from "./LeaderboardTimeframeSelector";
import UsernameDialog from "./UsernameDialog";

export function LeaderboardPage({ onClose }: { onClose: () => void }) {
  const [type, setType] = useLocalStorage<LeaderboardType>(
    "touchgrass-leaderboard-type",
    "total"
  );
  const [timeframe, setTimeframe] = useLocalStorage<LeaderboardTimeframe>(
    "touchgrass-leaderboard-timeframe",
    "week"
  );

  const { leaderboard, isLoading, error, refetch } = useLeaderboard(
    type,
    timeframe
  );

  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);

  const { user, update } = useUser();

  const {
    globalDuration,
    isLoading: isGlobalDurationLoading,
    error: globalDurationError,
  } = useGlobalDuration();

  return (
    <>
      <GenericPage
        title="Leaderboard"
        subtitle={
          isGlobalDurationLoading
            ? "..."
            : globalDurationError
            ? "Error"
            : `${formatDuration(globalDuration ?? 0, {
                hideMinutes: true,
              })} spent touching grass`
        }
        onClose={onClose}
        width={500}
        height={700}
      >
        {user && !user.isPublic ? (
          <PushButton
            onClick={async () => {
              if (user.username) {
                // just set ispublic to true
                update({ isPublic: true });
                await setIsPublic(true);
                await refetch();
              } else {
                // open dialog to add username
                setIsUsernameDialogOpen(true);
              }
            }}
            variant="primary"
            className="w-full mb-4"
          >
            Join Leaderboard
          </PushButton>
        ) : null}

        <div className="flex gap-2 items-stretch">
          <LeaderboardTypeSelect
            type={type}
            onTypeChange={setType}
            className="flex-1"
          />
          <LeaderboardTimeframeSelector
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            className="w-[60px] h-full"
          />
        </div>

        <div className="flex-grow overflow-y-auto mt-4">
          {isLoading ? (
            "Loading..."
          ) : error || !leaderboard ? (
            "Failed to load"
          ) : (
            <LeaderboardTable data={leaderboard} type={type} />
          )}
        </div>
      </GenericPage>

      <UsernameDialog
        isOpen={isUsernameDialogOpen}
        joinLeaderboard
        onClose={() => setIsUsernameDialogOpen(false)}
        onSuccess={() => {
          refetch();
          console.log("Username set successfully");
        }}
      />
    </>
  );
}
