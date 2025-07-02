"use client";

import { X } from "lucide-react";
import { useMemo } from "react";

import TranslucentCard from "@/components/TranslucentCard";
import { PushButton } from "@/components/ui/push-button";
import { useIsMobile } from "@/hooks/useIsMobile";
import { cn } from "@/lib/utils";

interface GenericPageProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose: () => void;
  children?: React.ReactNode | null;
  width: number;
  height: number;
  footer?: React.ReactNode;
  className?: string;
}

export function GenericPage({
  title,
  subtitle,
  onClose,
  children,
  width,
  height,
  footer,
  className,
}: GenericPageProps) {
  const isMobile = useIsMobile();
  const maxWidth = isMobile ? "100%" : `${width}px`;
  const maxHeight = isMobile ? "100%" : `${height}px`;

  const style = useMemo(
    () => ({
      maxWidth,
      maxHeight,
    }),
    [maxWidth, maxHeight]
  );

  return (
    <div className="fixed top-0 left-0 bottom-0 right-0 flex justify-center items-center">
      <TranslucentCard
        isFullScreen={isMobile}
        className={`p-4 w-full h-full flex flex-col backdrop-blur-lg`}
        style={style}
      >
        <div className="flex items-center justify-between">
          <h1 className="text-5xl [text-stroke:2px_#18320f] [-webkit-text-stroke:2px_#18320f]">
            {title}
          </h1>
          <PushButton className="mt-2" onClick={onClose}>
            <X className="w-5 h-5" />
          </PushButton>
        </div>

        {subtitle && (
          <p className="text-3xl text-white [text-stroke:1px_#18320f] [-webkit-text-stroke:1px_#18320f]">
            {subtitle}
          </p>
        )}

        <div
          className="h-fit flex-grow overflow-y-auto"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0px, black 24px, black calc(100% - 24px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0px, black 24px, black calc(100% - 24px), transparent 100%)",
          }}
        >
          <div className={cn("py-6", className)}>{children}</div>
        </div>

        {footer && (
          <div className="flex justify-center items-center pt-2 pb-4">
            {footer}
          </div>
        )}
      </TranslucentCard>
    </div>
  );
}
