import { SetMetadata } from '@nestjs/common';

// The key the guard reads. One constant, so a typo can't break it.
export const ROLES_KEY = 'roles';

// @Roles('admin') saves the allowed roles on the route
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
