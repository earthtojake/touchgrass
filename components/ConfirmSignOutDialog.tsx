"use client";

import Dialog from "./Dialog";
import { ButtonPushable } from "./ui/button-pushable";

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
          <ButtonPushable variant="gray" onClick={onClose}>
            Cancel
          </ButtonPushable>
          <ButtonPushable variant="destructive" onClick={onConfirm}>
            Sign Out
          </ButtonPushable>
        </div>
      </div>
    </Dialog>
  );
}
