import { Transform } from 'class-transformer';

// "Adrian@Mail.com " and "adrian@mail.com" must be the same account.
export const NormalizeEmail = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
