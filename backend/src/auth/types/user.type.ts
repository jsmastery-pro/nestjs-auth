import * as schema from '../../database/schema';

type UserRow = typeof schema.users.$inferSelect;

// The user we attach to the request: everything except the password hash.
export type UserType = Omit<UserRow, 'password'>;
