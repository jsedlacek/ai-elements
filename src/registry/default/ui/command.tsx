import * as React from "react";

import { cn } from "@/lib/utils";

export const Command = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex w-full flex-col overflow-hidden rounded-md border bg-background text-foreground",
      className
    )}
    {...props}
  />
);

export const CommandInput = ({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "h-9 w-full border-b bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground",
      className
    )}
    {...props}
  />
);

export const CommandList = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("max-h-64 overflow-auto", className)} {...props} />
);

export const CommandEmpty = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-3 text-sm text-muted-foreground", className)} {...props} />
);

export const CommandGroup = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-1", className)} {...props} />
);

export const CommandItem = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "cursor-pointer select-none rounded-sm px-2 py-1.5 text-sm hover:bg-accent",
      className
    )}
    {...props}
  />
);

export const CommandSeparator = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("my-1 h-px bg-border", className)} {...props} />
);
