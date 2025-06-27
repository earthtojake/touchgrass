"use client";

import { useState } from "react";

import UsernameDialog from "@/components/UsernameDialog";
import { useUser } from "@/hooks/useUser";

import { ButtonPushable } from "./ui/button-pushable";

interface UsernameButtonProps {
  className?: string;
}

export default function UsernameButton({ className }: UsernameButtonProps) {
  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);
  const { user, isAuthenticated } = useUser();

  // Only show button when authenticated and user has minimum focus time
  // if (
  //   !isAuthenticated ||
  //   !user ||
  //   user.totalDuration < MIN_SESSION_DURATION_SECONDS
  // ) {
  //   return null;
  // }

  return (
    <>
      <ButtonPushable
        onClick={() => setIsUsernameDialogOpen(true)}
        className={className}
        variant="primary"
      >
        {user.username ? user.username : "Join Leaderboard"}
      </ButtonPushable>

      <UsernameDialog
        isOpen={isUsernameDialogOpen}
        onClose={() => setIsUsernameDialogOpen(false)}
        onSuccess={() => {
          console.log("Username set successfully");
        }}
      />
    </>
  );
}
