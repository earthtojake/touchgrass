"use client";

import { useState } from "react";

import { GenericPage } from "@/components/GenericPage";
import { useUser } from "@/hooks/useUser";
import { setIsPublic } from "@/lib/supabase/set-is-public";
import { signOut } from "@/lib/supabase/sign-out";

import PasswordDialog from "./PasswordDialog";
import SignInDialog from "./SignInDialog";
import { ButtonPushable } from "./ui/button-pushable";
import { Switch } from "./ui/switch";
import UsernameDialog from "./UsernameDialog";

/**
 * page states:
 * - not signed in
 * - signed in
 *
 * functionality:
 * - signed in
 *   - add/change username
 *   - if username: toggle leaderboard visibility
 *   - add/change password
 *   - sign out
 * - signed out
 *   - message to complete x minutes to create an account
 *   - sign in
 */

const AccountSignedIn = ({
  onPasswordDialogOpen,
  onUsernameDialogOpen,
  onSignOut,
}: {
  onPasswordDialogOpen: () => void;
  onUsernameDialogOpen: () => void;
  onSignOut: () => void;
}) => {
  const { user, session, update } = useUser();

  if (!user) return null;

  const isAnonymous = !!session?.user.is_anonymous;

  return (
    <>
      <div className="flex items-center justify-between gap-x-4">
        <p className="text-xl">Username</p>
        <div className="flex items-center gap-x-4">
          <p className={`text-xl ${user.username ? "" : "text-gray-400"}`}>
            {user.username ? user.username : ""}
          </p>
          <ButtonPushable
            size={user.username ? "sm" : "md"}
            variant={user.username ? "default" : "primary"}
            onClick={onUsernameDialogOpen}
          >
            {!user.username ? "add username" : "change"}
          </ButtonPushable>
        </div>
      </div>

      <div className="flex items-center justify-between gap-x-4 w-full">
        <div className="flex-shrink">
          <p className="text-xl">Password</p>
          {isAnonymous ? (
            <p className="text-sm text-gray-400 max-w-[150px]">
              create a password to recover your account
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-x-4 justify-end flex-grow">
          <p className={isAnonymous ? "text-xl text-gray-400" : "text-xl"}>
            {isAnonymous ? "" : "••••••"}
          </p>
          <ButtonPushable
            size={isAnonymous ? "md" : "sm"}
            variant={isAnonymous ? "primary" : "default"}
            onClick={onPasswordDialogOpen}
          >
            {isAnonymous ? "create password" : "change"}
          </ButtonPushable>
        </div>
      </div>

      {user.username ? (
        <div className="flex items-center justify-between gap-x-4">
          <p className="text-xl">Show on leaderboard</p>
          <div className="flex items-center gap-x-4">
            <p className="text-xl">{user.isPublic ? "Yes" : "No"}</p>
            <Switch
              checked={user.isPublic}
              onCheckedChange={async (checked) => {
                update({ isPublic: checked });
                await setIsPublic(checked);
              }}
              className="data-[state=unchecked]:bg-[#18320f] data-[state=checked]:bg-green-600 border-2 border-[#18320f]"
            />
          </div>
        </div>
      ) : null}

      {!isAnonymous ? (
        <>
          <div className="h-[1px] w-full bg-[#18320f]" />
          <ButtonPushable variant="gray" onClick={onSignOut}>
            sign out
          </ButtonPushable>
        </>
      ) : null}
    </>
  );
};

const AccountSignedOut = ({ onSignIn }: { onSignIn: () => void }) => {
  return (
    <>
      <p className="text-xl text-center">
        you need at least 1 minute of grass time to create an account and save
        your progress
      </p>
      <div className="h-[1px] w-full bg-[#18320f]" />
      <div className="flex flex-col gap-y-4">
        <p className="text-xl text-center">
          already have an account? sign in below
        </p>
        <ButtonPushable onClick={onSignIn}>sign in</ButtonPushable>
      </div>
    </>
  );
};

export function AccountPage({ onClose }: { onClose: () => void }) {
  const { isCreated } = useUser();

  const [isUsernameDialogOpen, setIsUsernameDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isSignInDialogOpen, setIsSignInDialogOpen] = useState(false);

  return (
    <>
      <GenericPage
        title="Account"
        onClose={onClose}
        width={400}
        height={400}
        className="space-y-6"
      >
        {isCreated ? (
          <AccountSignedIn
            onPasswordDialogOpen={() => setIsPasswordDialogOpen(true)}
            onUsernameDialogOpen={() => setIsUsernameDialogOpen(true)}
            onSignOut={() => {
              signOut();
              onClose();
            }}
          />
        ) : (
          <AccountSignedOut onSignIn={() => setIsSignInDialogOpen(true)} />
        )}
      </GenericPage>

      <UsernameDialog
        isOpen={isUsernameDialogOpen}
        onClose={() => setIsUsernameDialogOpen(false)}
        onSuccess={() => {
          setIsUsernameDialogOpen(false);
        }}
      />

      <PasswordDialog
        isOpen={isPasswordDialogOpen}
        onClose={() => setIsPasswordDialogOpen(false)}
        onSuccess={() => {
          setIsPasswordDialogOpen(false);
        }}
      />

      <SignInDialog
        isOpen={isSignInDialogOpen}
        onClose={() => setIsSignInDialogOpen(false)}
        onSuccess={() => {
          setIsSignInDialogOpen(false);
        }}
      />
    </>
  );
}
