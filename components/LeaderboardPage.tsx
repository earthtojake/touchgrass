"use client";

import { CircleUserRound, X } from "lucide-react";
import { useState } from "react";
import { useLocalStorage } from "usehooks-ts";

import { Leaderboard } from "@/components/Leaderboard";
import { LeaderboardTypeSelect } from "@/components/LeaderboardTypeSelect";
import TranslucentCard from "@/components/TranslucentCard";
import { ButtonPushable } from "@/components/ui/button-pushable";
import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useUser } from "@/hooks/useUser";

import UsernameDialog from "./UsernameDialog";

export function LeaderboardPage({ onClose }: { onClose: () => void }) {
  const [type, setType] = useLocalStorage<"longest" | "total">(
    "touchgrass-leaderboard-type",
    "total"
  );

  const isMobile = useIsMobile();

  const { refetch } = useLeaderboard(type);

  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);

  const { user, isAuthenticated } = useUser();

  const showUsernameButton =
    isAuthenticated &&
    !!user &&
    user.totalDuration >= MIN_SESSION_DURATION_SECONDS;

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

        {showUsernameButton ? (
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

        <LeaderboardTypeSelect type={type} onTypeChange={setType} />

        <div className="flex-grow overflow-y-auto">
          <Leaderboard type={type} />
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
