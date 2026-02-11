import * as React from "react";

import { cn } from "@/lib/utils";

export type HoverCardProps = React.HTMLAttributes<HTMLDivElement> & {
  openDelay?: number;
  closeDelay?: number;
};

export const HoverCard = ({ children, className }: HoverCardProps) => (
  <div className={cn("group relative inline-flex", className)}>{children}</div>
);

export const HoverCardTrigger = ({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("inline-flex", className)} {...props}>
    {children}
  </span>
);

export const HoverCardContent = ({
  className,
  align = "center",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "center" | "end";
}) => {
  const alignment =
    align === "start"
      ? "left-0"
      : align === "end"
      ? "right-0"
      : "left-1/2 -translate-x-1/2";

  return (
    <div
      className={cn(
        "absolute z-50 mt-2 hidden min-w-[200px] rounded-md border bg-background p-3 text-sm shadow-md group-hover:block",
        alignment,
        className
      )}
      {...props}
    />
  );
};
