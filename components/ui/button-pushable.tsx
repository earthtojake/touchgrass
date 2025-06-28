import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface ButtonPushableProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  children: React.ReactNode;
  variant?: "primary" | "default" | "gray" | "destructive";
  size?: "sm" | "md" | "lg";
  contentClassName?: string;
}

const ButtonPushable = React.forwardRef<HTMLButtonElement, ButtonPushableProps>(
  (
    {
      className,
      asChild = false,
      variant = "secondary",
      size = "md",
      children,
      contentClassName,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    const bgBack =
      variant === "primary"
        ? "bg-green-800"
        : variant === "gray"
        ? "bg-gray-800"
        : variant === "destructive"
        ? "bg-red-900"
        : "bg-[#18320f]";
    const bgFront =
      variant === "primary"
        ? "bg-green-600 border-green-800"
        : variant === "gray"
        ? "bg-gray-700 border-gray-800"
        : variant === "destructive"
        ? "bg-red-800 border-red-900"
        : "bg-[#2e5e25] border-[#18320f]";

    const sizeFront =
      size === "lg"
        ? "px-4 py-3 translate-y-[-10px] text-4xl min-h-[72px] min-w-[82px]"
        : size === "md"
        ? "px-3 py-2 translate-y-[-6px] min-h-[48px] min-w-[54px]"
        : "px-2 py-1 translate-y-[-3px] min-h-[32px] min-w-[36px] text-sm";

    const sizeBack =
      size === "lg" ? "mt-[10px]" : size === "md" ? "mt-[6px]" : "mt-[3px]";

    return (
      <Comp
        ref={ref}
        className={cn(
          "rounded-lg border-none p-0 cursor-pointer outline-offset-4 active:[&_.front]:translate-y-[-2px] select-none disabled:cursor-not-allowed disabled:opacity-50",
          bgBack,
          sizeBack,
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "px-4 py-3 rounded-lg border-2 text-white transform transition-transform duration-75 front flex items-center justify-center",
            bgFront,
            sizeFront,
            contentClassName
          )}
        >
          {children}
        </div>
      </Comp>
    );
  }
);

ButtonPushable.displayName = "ButtonPushable";

export { ButtonPushable };
