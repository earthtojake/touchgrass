import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface ButtonPushableProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  children: React.ReactNode;
  variant?: "primary" | "default" | "gray";
  size?: "md" | "lg";
}

const ButtonPushable = React.forwardRef<HTMLButtonElement, ButtonPushableProps>(
  (
    {
      className,
      asChild = false,
      variant = "secondary",
      size = "md",
      children,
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
        : "bg-[#18320f]";
    const bgFront =
      variant === "primary"
        ? "bg-green-600 border-green-800"
        : variant === "gray"
        ? "bg-gray-700 border-gray-800"
        : "bg-[#2e5e25] border-[#18320f]";

    const sizeFront =
      size === "lg"
        ? "px-4 py-3 translate-y-[-10px]"
        : "px-3 py-2 translate-y-[-6px]";

    return (
      <Comp
        ref={ref}
        className={cn(
          "rounded-lg border-none p-0 cursor-pointer outline-offset-4 active:[&_.front]:translate-y-[-2px] select-none",
          bgBack,
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "block px-4 py-3 rounded-lg border-2 text-white transform transition-transform duration-75 front",
            bgFront,
            sizeFront
          )}
        >
          {children}
        </span>
      </Comp>
    );
  }
);

ButtonPushable.displayName = "ButtonPushable";

export { ButtonPushable };
