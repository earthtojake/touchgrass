"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useUser } from "@/hooks/useUser";
import { setIsPublic } from "@/lib/supabase/set-is-public";
import { setUsername } from "@/lib/supabase/set-username";
import { validateUsername } from "@/lib/validate-username";

import Dialog from "./Dialog";
import { ButtonPushable } from "./ui/button-pushable";

interface UsernameDialogProps {
  isOpen: boolean;
  joinLeaderboard?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function UsernameDialog({
  isOpen,
  joinLeaderboard,
  onClose,
  onSuccess,
}: UsernameDialogProps) {
  const [username, setUsernameValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { user, update } = useUser();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const hasUsername = !!(user && user.username);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!username.trim()) {
        setError("Username cannot be empty");
        return;
      }

      setIsSubmitting(true);
      setError("");

      try {
        const tidyUsername = username.trim().toLowerCase();

        const validateResult = validateUsername(tidyUsername);

        if (!validateResult.isValid) {
          setError(validateResult.error || "Invalid username");
          return;
        }

        if (joinLeaderboard) {
          await Promise.all([setIsPublic(true), setUsername(tidyUsername)]);
          update({ username: tidyUsername, isPublic: true });
        } else {
          await setUsername(tidyUsername);
          update({ username: tidyUsername });
        }

        onSuccess();
        onClose();
        setUsernameValue("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to set username");
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, update, onSuccess, onClose, joinLeaderboard]
  );

  const handleClose = () => {
    if (!isSubmitting) {
      setUsernameValue("");
      setError("");
      onClose();
    }
  };

  return (
    <Dialog
      title={
        hasUsername
          ? "Change Username"
          : joinLeaderboard
          ? "Join Leaderboard"
          : "Add Username"
      }
      isOpen={isOpen}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="mb-6 space-y-2">
          <label htmlFor="username" className="block text-white">
            Username
          </label>
          <input
            ref={inputRef}
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsernameValue(e.target.value.toLowerCase())}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
            placeholder="Enter your username"
            disabled={isSubmitting}
          />
        </div>

        {error && <div className="text-red-400 mb-6">{error}</div>}

        <div className="flex justify-end gap-3">
          <ButtonPushable
            type="button"
            variant="gray"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </ButtonPushable>
          <ButtonPushable
            type="submit"
            variant="primary"
            disabled={
              isSubmitting ||
              !username.trim() ||
              !!(user && username.trim() === user.username)
            }
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </ButtonPushable>
        </div>
      </form>
    </Dialog>
  );
}
