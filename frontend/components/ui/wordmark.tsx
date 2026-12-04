import { cn } from "@/lib/utils";

type WordmarkProps = {
  className?: string;
};

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "font-mono font-medium uppercase tracking-wordmark text-chalk",
        className,
      )}
    >
      Javascript Mastery
    </span>
  );
}
