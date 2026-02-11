import * as React from "react";

import { cn } from "@/lib/utils";

export const TooltipProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => <>{children}</>;

export const Tooltip = ({
  children,
  className,
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("group relative inline-flex", className)}>
    {children}
  </div>
);

export const TooltipTrigger = ({
  children,
  className,
  asChild,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { asChild?: boolean }) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ...props,
      className: cn((children.props as { className?: string }).className, className),
    } as React.HTMLAttributes<HTMLSpanElement>);
  }

  return (
    <span className={cn("inline-flex", className)} {...props}>
      {children}
    </span>
  );
};

export const TooltipContent = ({
  className,
  side = "top",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { side?: "top" | "bottom" | "left" | "right" }) => {
  const position =
    side === "bottom"
      ? "top-full mt-2"
      : side === "left"
      ? "right-full mr-2"
      : side === "right"
      ? "left-full ml-2"
      : "bottom-full mb-2";

  return (
    <div
      className={cn(
        "pointer-events-none absolute z-50 whitespace-nowrap rounded-md border bg-background px-2 py-1 text-xs text-foreground shadow-sm opacity-0 transition-opacity group-hover:opacity-100",
        position,
        className
      )}
      {...props}
    />
  );
};
