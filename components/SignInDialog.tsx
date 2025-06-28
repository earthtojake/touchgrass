"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { createBrowserClient } from "@/lib/supabase/client";
import { fetchUserIdForUsername } from "@/lib/supabase/fetch-user-id-for-username";

import Dialog from "./Dialog";
import { ButtonPushable } from "./ui/button-pushable";

interface SignInDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SignInDialog({
  isOpen,
  onClose,
  onSuccess,
}: SignInDialogProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && usernameRef.current) {
      usernameRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!username.trim()) {
        setError("Username cannot be empty");
        return;
      }

      if (!password.trim()) {
        setError("Password cannot be empty");
        return;
      }

      setIsSubmitting(true);
      setError("");

      try {
        // Step 1: Fetch user_id for username
        const userId = await fetchUserIdForUsername(username.trim());

        if (!userId) {
          setError("Invalid username or password");
          return;
        }

        // Step 2: Sign in with Supabase using user_id as email
        const supabase = createBrowserClient();
        const email = `${userId}@touchgrass.internal`;

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setError("Invalid username or password");
          return;
        }

        onSuccess();
        onClose();
        setUsername("");
        setPassword("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to sign in");
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, password, onSuccess, onClose]
  );

  const handleClose = () => {
    if (!isSubmitting) {
      setUsername("");
      setPassword("");
      setError("");
      onClose();
    }
  };

  const isFormValid = username.trim() && password.trim();

  return (
    <Dialog title="Sign In" isOpen={isOpen} onClose={handleClose}>
      <form onSubmit={handleSubmit}>
        <div className="mb-6 space-y-2">
          <label htmlFor="username" className="block text-white">
            Username
          </label>
          <input
            ref={usernameRef}
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
            placeholder="Enter your username"
            disabled={isSubmitting}
          />
        </div>

        <div className="mb-6 space-y-2">
          <label htmlFor="password" className="block text-white">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
            placeholder="Enter your password"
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
            disabled={isSubmitting || !isFormValid}
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </ButtonPushable>
        </div>
      </form>
    </Dialog>
  );
}
