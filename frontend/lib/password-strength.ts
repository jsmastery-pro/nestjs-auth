export type PasswordBand = "weak" | "fair" | "strong";

export type PasswordStrength = {
  score: number;
  band: PasswordBand;
  label: string;
};

const CHARACTER_CLASSES = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/];

const BAND_LABELS: Record<PasswordBand, string> = {
  weak: "Weak",
  fair: "Fair",
  strong: "Strong",
};

export function getPasswordStrength(password: string): PasswordStrength {
  const classesUsed = CHARACTER_CLASSES.filter((pattern) =>
    pattern.test(password),
  ).length;

  // Length is weighted above character variety on purpose: a long
  // passphrase is stronger than a short string with every class in it.
  const lengthPoints =
    password.length >= 20
      ? 3
      : password.length >= 16
        ? 2
        : password.length >= 12
          ? 1
          : 0;

  const score = password.length === 0 ? 0 : classesUsed + lengthPoints;

  const band: PasswordBand =
    password.length < 8 || score <= 2 ? "weak" : score <= 4 ? "fair" : "strong";

  return { score, band, label: BAND_LABELS[band] };
}
