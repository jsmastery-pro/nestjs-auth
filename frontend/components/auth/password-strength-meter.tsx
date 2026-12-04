import { getPasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

type PasswordStrengthMeterProps = {
  password: string;
};

const SEGMENTS = [0, 1, 2];

const BAND_SEGMENTS = {
  weak: 1,
  fair: 2,
  strong: 3,
};

export function PasswordStrengthMeter({
  password,
}: PasswordStrengthMeterProps) {
  if (password.length === 0) {
    return null;
  }

  const { band, label } = getPasswordStrength(password);
  const filled = BAND_SEGMENTS[band];

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1">
        {SEGMENTS.map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-0.5 flex-1 rounded-full transition-colors duration-150",
              segment < filled ? "bg-chalk" : "bg-line",
            )}
          />
        ))}
      </div>
      <span className="font-mono text-xs tracking-label text-muted">
        {label}
      </span>
    </div>
  );
}
