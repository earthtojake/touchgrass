import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface ButtonPushableProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  children: React.ReactNode;
}

const ButtonPushable = React.forwardRef<HTMLButtonElement, ButtonPushableProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(
          "bg-green-900 rounded-xl border-none p-0 cursor-pointer outline-offset-4 active:[&_.front]:translate-y-[-2px] select-none",
          className
        )}
        {...props}
      >
        <span className="block px-[42px] py-3 rounded-xl bg-green-700 border-3 border-green-900 text-white transform translate-y-[-10px] transition-transform duration-75 front">
          {children}
        </span>
      </Comp>
    );
  }
);

ButtonPushable.displayName = "ButtonPushable";

export { ButtonPushable };
