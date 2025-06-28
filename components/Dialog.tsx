"use client";

import { ReactNode } from "react";

import TranslucentCard from "./TranslucentCard";

interface DialogProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

export default function Dialog({
  title,
  isOpen,
  onClose,
  children,
}: DialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 bottom-0 bg-[#18320f]/30 backdrop-blur-lg flex items-center justify-center z-50"
      onClick={onClose}
    >
      <TranslucentCard
        className="p-6 w-full max-w-md mx-4 space-y-4 flex flex-col bg-green-600/10"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-3xl text-white">{title}</h2>
        {children}
      </TranslucentCard>
    </div>
  );
}
