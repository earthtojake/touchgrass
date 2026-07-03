import { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface TranslucentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  isFullScreen?: boolean;
}

export default function TranslucentCard({
  children,
  className = "",
  isFullScreen = false,
  ...props
}: TranslucentCardProps) {
  const fsClassname = !isFullScreen
    ? "rounded-lg border-[#18320f] border-2"
    : "";

  return (
    <div
      className={cn(
        "bg-[#18320f]/30 backdrop-blur-sm text-white py-2 px-4",
        fsClassname,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
