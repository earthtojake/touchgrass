"use client";

import { CircleUserRound, X } from "lucide-react";
import { useState } from "react";
import { useLocalStorage } from "usehooks-ts";

import { LeaderboardTypeSelect } from "@/components/LeaderboardTypeSelect";
import TranslucentCard from "@/components/TranslucentCard";
import { ButtonPushable } from "@/components/ui/button-pushable";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useUser } from "@/hooks/useUser";
import {
  LeaderboardTimeframe,
  LeaderboardType,
} from "@/lib/supabase/fetch-leaderboard";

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
    "all"
  );

  const isMobile = useIsMobile();

  const { leaderboard, isLoading, error, refetch } = useLeaderboard(
    type,
    timeframe
  );

  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);

  const { user, isCreated } = useUser();

  return (
    <div className="fixed top-0 left-0 bottom-0 right-0 flex justify-center items-center">
      <TranslucentCard
        isFullScreen={isMobile}
        className="p-4 w-full md:max-w-[500px] h-full md:max-h-[700px] space-y-4 flex flex-col pb-8 backdrop-blur-md"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-5xl [text-stroke:2px_#18320f] [-webkit-text-stroke:2px_#18320f]">
            Leaderboard
          </h1>
          <ButtonPushable className="mt-2" onClick={onClose}>
            <X className="w-6 h-6" />
          </ButtonPushable>
        </div>

        {isCreated ? (
          <ButtonPushable
            onClick={() => setIsUsernameDialogOpen(true)}
            variant={user?.username ? "default" : "primary"}
            className="w-full mt-2"
            size={!user?.username ? "lg" : "md"}
          >
            <div className="flex items-center gap-2 justify-center">
              {user?.username ? <CircleUserRound className="w-5 h-5" /> : null}
              {user?.username ? user.username : "Join Leaderboard"}
            </div>
          </ButtonPushable>
        ) : (
          <p>
            You can join the leaderboard when you have more than 1 minute of
            total grass time.
          </p>
        )}

        <div className="flex gap-2 items-stretch">
          <LeaderboardTypeSelect
            type={type}
            onTypeChange={setType}
            className="flex-1"
          />
          <LeaderboardTimeframeSelector
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            className="w-[70px] h-full"
          />
        </div>

        <div className="flex-grow overflow-y-auto">
          {isLoading ? (
            "Loading..."
          ) : error || !leaderboard ? (
            "Failed to load"
          ) : (
            <LeaderboardTable data={leaderboard} type={type} />
          )}
        </div>
      </TranslucentCard>

      <UsernameDialog
        isOpen={isUsernameDialogOpen}
        onClose={() => setIsUsernameDialogOpen(false)}
        onSuccess={() => {
          refetch();
          console.log("Username set successfully");
        }}
      />
    </div>
  );
}
