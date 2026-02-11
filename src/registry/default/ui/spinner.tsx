import * as React from "react";

import { cn } from "@/lib/utils";

export const Spinner = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground",
      className
    )}
    {...props}
  />
);
