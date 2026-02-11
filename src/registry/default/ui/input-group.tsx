import * as React from "react";

import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/registry/default/ui/button";

export const InputGroup = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex w-full flex-col gap-2 rounded-xl border bg-background p-2",
      className
    )}
    {...props}
  />
);

export const InputGroupAddon = ({
  className,
  align = "center",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "center" | "block-end";
}) => (
  <div
    className={cn(
      "flex items-center gap-2",
      align === "block-end" && "items-end",
      className
    )}
    {...props}
  />
);

export const InputGroupTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-16 w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground",
      className
    )}
    {...props}
  />
));
InputGroupTextarea.displayName = "InputGroupTextarea";

export type InputGroupButtonProps = ButtonProps;

export const InputGroupButton = ({ className, ...props }: InputGroupButtonProps) => (
  <Button className={cn("shrink-0", className)} {...props} />
);
