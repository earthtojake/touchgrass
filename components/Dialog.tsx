"use client";

import { ReactNode } from "react";

import TranslucentCard from "./TranslucentCard";

interface DialogProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  variant?: "default" | "gray";
}

export default function Dialog({
  title,
  isOpen,
  onClose,
  children,
  variant = "default",
}: DialogProps) {
  if (!isOpen) return null;

  const bgColor =
    variant === "gray" ? "bg-gray-900 border-gray-700" : "bg-green-600/10";
  const overlayColor = variant === "gray" ? "bg-black/10" : "bg-[#18320f]/30";

  return (
    <div
      className={`fixed top-0 left-0 right-0 bottom-0 ${overlayColor} backdrop-blur-lg flex items-center justify-center z-50`}
      onClick={onClose}
    >
      <TranslucentCard
        className={`p-6 w-full max-w-md mx-4 space-y-4 flex flex-col ${bgColor}`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-3xl text-white">{title}</h2>
        {children}
      </TranslucentCard>
    </div>
  );
}
