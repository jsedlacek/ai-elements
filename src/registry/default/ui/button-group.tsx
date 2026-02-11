import * as React from "react";

import { cn } from "@/lib/utils";

export type ButtonGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical";
};

export const ButtonGroup = ({
  className,
  orientation = "horizontal",
  ...props
}: ButtonGroupProps) => (
  <div
    className={cn(
      "inline-flex items-center",
      orientation === "vertical" ? "flex-col" : "flex-row",
      className
    )}
    {...props}
  />
);

export type ButtonGroupTextProps = React.HTMLAttributes<HTMLSpanElement>;

export const ButtonGroupText = ({
  className,
  ...props
}: ButtonGroupTextProps) => (
  <span
    className={cn(
      "inline-flex h-8 items-center rounded-md border border-input bg-background px-2 text-xs",
      className
    )}
    {...props}
  />
);
