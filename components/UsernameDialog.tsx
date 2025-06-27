"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useUser } from "@/hooks/useUser";
import { setUsername } from "@/lib/supabase/set-username";
import { validateUsername } from "@/lib/validate-username";

import TranslucentCard from "./TranslucentCard";
import { ButtonPushable } from "./ui/button-pushable";

interface UsernameDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// BLOCK: "join leaderboard"
export default function UsernameDialog({
  isOpen,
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

  const router = useRouter();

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
        const hadUsername = !!(user && user.username);

        const tidyUsername = username.trim().toLowerCase();

        const validateResult = validateUsername(tidyUsername);

        if (!validateResult.isValid) {
          setError(validateResult.error || "Invalid username");
          return;
        }

        await setUsername(tidyUsername);
        update({ username: tidyUsername });

        onSuccess();
        onClose();
        setUsernameValue("");

        if (!hadUsername) {
          router.push("/leaderboard");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to set username");
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, router, update, onSuccess, onClose, user]
  );

  const handleClose = () => {
    if (!isSubmitting) {
      setUsernameValue("");
      setError("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 bottom-0 bg-[#00000014] flex items-center justify-center z-50"
      onClick={onClose}
    >
      <TranslucentCard
        className="p-6 w-full max-w-md mx-4 space-y-4 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-3xl text-white">
          {hasUsername ? "Change Username" : "Join Leaderboard"}
        </h2>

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
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-white placeholder-gray-500"
              placeholder="Enter your username"
              disabled={isSubmitting}
            />
          </div>

          {error && <div className="text-red-600 mb-6">{error}</div>}

          <div className="flex justify-end gap-3">
            <ButtonPushable
              type="button"
              variant="gray"
              onClick={handleClose}
              disabled={isSubmitting}
              className="disabled:opacity-50"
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
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </ButtonPushable>
          </div>
        </form>
      </TranslucentCard>
    </div>
  );
}
