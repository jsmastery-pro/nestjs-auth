import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { and, eq, gt } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../../database/database.module';
import * as schema from '../../database/schema';
import { hashToken } from '../utils/token.util';
import { SESSION_COOKIE } from '../utils/session-cookie.util';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // 1. Read the raw session id from the cookie
    const sessionId = request.cookies?.[SESSION_COOKIE] as string | undefined;
    if (!sessionId) {
      throw new UnauthorizedException('Not authenticated');
    }

    // 2. Hash it the same way we stored it, then look it up (must be unexpired)
    const [session] = await this.db
      .select()
      .from(schema.sessions)
      .where(
        and(
          eq(schema.sessions.hashedSessionId, hashToken(sessionId)),
          gt(schema.sessions.expiresAt, new Date()),
        ),
      );

    if (!session) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    // 3. Load the user fresh on every request (so role changes and
    //    deleted users take effect immediately) and attach it.
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, session.userId));

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    request['user'] = safeUser;

    return true;
  }
}
