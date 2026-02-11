import * as React from "react";

import { cn } from "@/lib/utils";

type DropdownContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const DropdownContext = React.createContext<DropdownContextValue | null>(null);

export const DropdownMenu = ({
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const [open, setOpen] = React.useState(false);
  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-flex" {...props}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

export const DropdownMenuTrigger = ({
  children,
  asChild,
  ...props
}: React.HTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) => {
  const ctx = React.useContext(DropdownContext);
  if (!ctx) {
    throw new Error("DropdownMenuTrigger must be used within DropdownMenu");
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    ctx.setOpen(!ctx.open);
    props.onClick?.(event);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        (children.props as { onClick?: typeof handleClick }).onClick?.(event);
        handleClick(event);
      },
    } as React.HTMLAttributes<HTMLButtonElement>);
  }

  return (
    <button type="button" {...props} onClick={handleClick}>
      {children}
    </button>
  );
};

export const DropdownMenuContent = ({
  className,
  align = "start",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "end" | "center";
}) => {
  const ctx = React.useContext(DropdownContext);
  if (!ctx) {
    throw new Error("DropdownMenuContent must be used within DropdownMenu");
  }

  if (!ctx.open) {
    return null;
  }

  const alignment =
    align === "end"
      ? "right-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0";

  return (
    <div
      className={cn(
        "absolute z-50 mt-2 min-w-[180px] rounded-md border bg-background p-1 text-sm shadow-md",
        alignment,
        className
      )}
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        ctx.setOpen(false);
      }}
    />
  );
};

export const DropdownMenuItem = ({
  className,
  onSelect,
  onClick,
  ...props
}: Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  onSelect?: (event: Event) => void;
}) => (
  <div
    className={cn(
      "flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent",
      className
    )}
    onClick={(event) => {
      onSelect?.(event.nativeEvent);
      onClick?.(event);
    }}
    {...props}
  />
);
