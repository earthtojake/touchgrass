"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useUser } from "@/hooks/useUser";
import { setUsername } from "@/lib/supabase/set-username";
import { updatePasswordClient } from "@/lib/supabase/update-password-client";
import { validatePassword } from "@/lib/validate-password";
import { validateUsername } from "@/lib/validate-username";

import Dialog from "./Dialog";
import { ButtonPushable } from "./ui/button-pushable";

interface PasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PasswordDialog({
  isOpen,
  onClose,
  onSuccess,
}: PasswordDialogProps) {
  const [username, setUsernameValue] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { user, session, update } = useUser();

  useEffect(() => {
    if (isOpen) {
      if (!user?.username && usernameRef.current) {
        usernameRef.current.focus();
      } else if (passwordRef.current) {
        passwordRef.current.focus();
      }
    }
  }, [isOpen, user?.username]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      setIsSubmitting(true);
      setError("");

      try {
        // If user has no username, set it first
        let isCreatingUsername = false;
        if (!user?.username) {
          if (!username.trim()) {
            setError("Username cannot be empty");
            return;
          }

          const tidyUsername = username.trim().toLowerCase();
          const validateResult = validateUsername(tidyUsername);

          if (!validateResult.isValid) {
            setError(validateResult.error || "Invalid username");
            return;
          }

          await setUsername(tidyUsername);
          isCreatingUsername = true;
        }

        // Then handle password logic
        if (!password.trim()) {
          setError("Password cannot be empty");
          return;
        }

        if (password !== confirmPassword) {
          setError("Passwords do not match");
          return;
        }

        const validateResult = validatePassword(password);

        if (!validateResult.isValid) {
          setError(validateResult.error || "Invalid password");
          return;
        }

        await updatePasswordClient(password);

        if (isCreatingUsername) {
          const tidyUsername = username.trim().toLowerCase();
          update({ username: tidyUsername });
        }

        onSuccess();
        onClose();
        setUsername("");
        setPassword("");
        setConfirmPassword("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update settings"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      username,
      password,
      confirmPassword,
      user?.username,
      onSuccess,
      onClose,
      update,
    ]
  );

  const handleClose = () => {
    if (!isSubmitting) {
      setUsername("");
      setPassword("");
      setConfirmPassword("");
      setError("");
      onClose();
    }
  };

  const isAnonymous = !!session?.user.is_anonymous;
  const hasUsername = !!(user && user.username);

  const isFormValid = hasUsername
    ? password.trim() && confirmPassword.trim() && password === confirmPassword
    : username.trim() &&
      password.trim() &&
      confirmPassword.trim() &&
      password === confirmPassword;

  return (
    <Dialog
      title={isAnonymous ? "Create Password" : "Change Password"}
      isOpen={isOpen}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit}>
        {!hasUsername && (
          <div className="mb-6 space-y-2">
            <label htmlFor="username" className="block text-white">
              Username
            </label>
            <input
              ref={usernameRef}
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsernameValue(e.target.value.toLowerCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
              placeholder="Enter your username"
              disabled={isSubmitting}
            />
          </div>
        )}

        <div className="mb-6 space-y-2">
          <label htmlFor="password" className="block text-white">
            {hasUsername ? "New Password" : "Password"}
          </label>
          <input
            ref={passwordRef}
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
            placeholder={
              hasUsername ? "Enter your new password" : "Enter your password"
            }
            disabled={isSubmitting}
          />
        </div>

        <div className="mb-6 space-y-2">
          <label htmlFor="confirmPassword" className="block text-white">
            Confirm Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent text-white placeholder-gray-400"
            placeholder="Confirm your password"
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
            {isSubmitting ? "Submitting..." : "Submit"}
          </ButtonPushable>
        </div>
      </form>
    </Dialog>
  );
}
