import * as React from "react";

import { cn } from "@/lib/utils";

type SelectContextValue = {
  value?: string;
  setValue: (value: string) => void;
};

const SelectContext = React.createContext<SelectContextValue | null>(null);

export const Select = ({
  children,
  value: controlledValue,
  onValueChange,
}: {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
}) => {
  const [value, setValue] = React.useState(controlledValue);
  const set = (next: string) => {
    setValue(next);
    onValueChange?.(next);
  };
  return (
    <SelectContext.Provider value={{ value, setValue: set }}>
      <div className="relative inline-flex">{children}</div>
    </SelectContext.Provider>
  );
};

export const SelectTrigger = ({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    className={cn(
      "inline-flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm",
      className
    )}
    type="button"
    {...props}
  />
);

export const SelectValue = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("truncate", className)} {...props} />
);

export const SelectContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "absolute z-50 mt-2 min-w-[180px] rounded-md border bg-background p-1 text-sm shadow-md",
      className
    )}
    {...props}
  />
);

export const SelectItem = ({
  className,
  value,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { value: string }) => {
  const ctx = React.useContext(SelectContext);
  return (
    <div
      className={cn(
        "cursor-pointer select-none rounded-sm px-2 py-1.5 text-sm hover:bg-accent",
        className
      )}
      onClick={() => ctx?.setValue(value)}
      {...props}
    />
  );
};
