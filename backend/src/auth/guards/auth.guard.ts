import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { createHash } from 'crypto';
import { and, eq, gt } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../../database/database.module';
import * as schema from '../../database/schema';
import { UserType } from '../types/user.type';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UserType }>();

    const sessionId = request.cookies?.['session_id'] as string | undefined;

    if (!sessionId) {
      throw new UnauthorizedException('Not authenticated');
    }

    const hashedSessionId = createHash('sha256')
      .update(sessionId)
      .digest('hex');

    const [session] = await this.db
      .select()
      .from(schema.sessions)
      .where(
        and(
          eq(schema.sessions.hashedSessionId, hashedSessionId),
          gt(schema.sessions.expiresAt, new Date()),
        ),
      );

    if (!session) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, session.userId));

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    const { password: _password, ...safeUser } = user;
    request.user = safeUser;

    return true;
  }
}
