import type { ComponentProps } from "react";

import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "default" | "sm";

export const BUTTON_BASE =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export const BUTTON_VARIANTS = {
  primary: "bg-chalk text-ink hover:bg-chalk/90",
  secondary: "border border-line bg-transparent text-chalk hover:bg-surface-2",
  danger: "border border-danger bg-transparent text-danger hover:bg-surface-2",
};

export const BUTTON_SIZES = {
  default: "h-10 px-4 text-sm",
  sm: "h-8 px-3 text-xs",
};

export function Button({
  variant = "primary",
  size = "default",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        BUTTON_BASE,
        "disabled:cursor-not-allowed disabled:opacity-50",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
