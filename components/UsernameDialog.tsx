"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useUser } from "@/hooks/useUser";
import { setUsername } from "@/lib/supabase/set-username";
import { validateUsername } from "@/lib/validate-username";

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
      className="fixed inset-0 bg-[#000000b0] flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl mb-4 text-black">
          {hasUsername ? "Change Username" : "Join Leaderboard"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="username"
              className="block text-sm text-gray-700 mb-2"
            >
              Username
            </label>
            <input
              ref={inputRef}
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsernameValue(e.target.value.toLowerCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
              placeholder="Enter your username"
              disabled={isSubmitting}
            />
          </div>

          {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting ||
                !username.trim() ||
                !!(user && username.trim() === user.username)
              }
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
