"use client";

import Dialog from "./Dialog";
import { PushButton } from "./ui/push-button";

interface ConfirmSignOutDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmSignOutDialog({
  isOpen,
  onClose,
  onConfirm,
}: ConfirmSignOutDialogProps) {
  return (
    <Dialog title="Sign Out" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-lg">
          Warning: If you sign out without creating a password,{" "}
          <u>you will not be able to recover your account.</u>
        </p>
        <div className="flex gap-x-4 justify-end">
          <PushButton variant="gray" onClick={onClose}>
            Cancel
          </PushButton>
          <PushButton variant="destructive" onClick={onConfirm}>
            Sign Out
          </PushButton>
        </div>
      </div>
    </Dialog>
  );
}
