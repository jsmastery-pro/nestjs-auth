import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { and, eq, gt, ne } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { MailService } from '../mail/mail.service';
import { generateToken, hashToken } from './utils/token.util';
import { SESSION_TTL_MS } from './utils/session-cookie.util';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

type TokenType = 'email_verification' | 'password_reset';

const VERIFICATION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const RESET_TTL_MS = 1000 * 60 * 60; // 1 hour

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
    private mailService: MailService,
  ) {}

  // ---------- helpers ----------

  private async findUserByEmail(email: string) {
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email));
    return user;
  }

  // Creates a fresh one-time token and removes any older token of the
  // same type, so only the newest link works. Returns the RAW token
  // (for the email). Only the hash is stored.
  private async issueToken(userId: string, type: TokenType, ttlMs: number) {
    const token = generateToken();

    await this.db
      .delete(schema.verificationTokens)
      .where(
        and(
          eq(schema.verificationTokens.userId, userId),
          eq(schema.verificationTokens.type, type),
        ),
      );

    await this.db.insert(schema.verificationTokens).values({
      token: hashToken(token),
      type,
      userId,
      expiresAt: new Date(Date.now() + ttlMs),
    });

    return token;
  }

  // Finds a valid, unexpired token of the given type, or throws.
  private async findValidToken(token: string, type: TokenType) {
    const [record] = await this.db
      .select()
      .from(schema.verificationTokens)
      .where(
        and(
          eq(schema.verificationTokens.token, hashToken(token)),
          eq(schema.verificationTokens.type, type),
          gt(schema.verificationTokens.expiresAt, new Date()),
        ),
      );

    if (!record) {
      throw new BadRequestException('Invalid or expired token');
    }

    return record;
  }

  private async sendVerification(user: typeof schema.users.$inferSelect) {
    const token = await this.issueToken(
      user.id,
      'email_verification',
      VERIFICATION_TTL_MS,
    );

    try {
      await this.mailService.sendVerificationEmail(
        user.email,
        user.name,
        token,
      );
    } catch (err) {
      // Don't fail the request: the user can use "resend verification".
      this.logger.error((err as Error).message);
    }
  }

  // ---------- signup + verification ----------

  async signUp(dto: SignUpDto) {
    const existing = await this.findUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    // argon2 generates a random salt and stores it inside the hash.
    const hashedPassword = await argon2.hash(dto.password);

    const [user] = await this.db
      .insert(schema.users)
      .values({ name: dto.name, email: dto.email, password: hashedPassword })
      .returning();

    await this.sendVerification(user);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async verifyEmail(token: string) {
    const record = await this.findValidToken(token, 'email_verification');

    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ emailVerified: true })
        .where(eq(schema.users.id, record.userId));

      await tx
        .delete(schema.verificationTokens)
        .where(eq(schema.verificationTokens.id, record.id));
    });

    return { message: 'Email verified successfully' };
  }

  async resendVerification(email: string) {
    const user = await this.findUserByEmail(email);

    if (user && !user.emailVerified) {
      await this.sendVerification(user);
    }

    // Same answer either way, so this can't be used to check which emails exist.
    return {
      message: 'If that account needs verification, a new link has been sent',
    };
  }

  // ---------- sessions ----------

  async signIn(dto: SignInDto) {
    const user = await this.findUserByEmail(dto.email);

    // Same error whether the email doesn't exist or the password is wrong.
    if (!user || !(await argon2.verify(user.password, dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Credentials are correct, but the account isn't allowed in yet.
    if (!user.emailVerified) {
      throw new ForbiddenException('Please verify your email first');
    }

    // Raw id goes in the cookie, only the hash goes in the database.
    const sessionId = generateToken();

    await this.db.insert(schema.sessions).values({
      hashedSessionId: hashToken(sessionId),
      userId: user.id,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    return { user: safeUser, sessionId };
  }

  async signOut(sessionId?: string) {
    if (sessionId) {
      await this.db
        .delete(schema.sessions)
        .where(eq(schema.sessions.hashedSessionId, hashToken(sessionId)));
    }

    return { message: 'Logged out successfully' };
  }

  // ---------- passwords ----------

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.findUserByEmail(dto.email);

    if (user) {
      const token = await this.issueToken(
        user.id,
        'password_reset',
        RESET_TTL_MS,
      );

      try {
        await this.mailService.sendPasswordResetEmail(
          user.email,
          user.name,
          token,
        );
      } catch (err) {
        this.logger.error((err as Error).message);
      }
    }

    // Same answer either way: don't reveal which emails are registered.
    return { message: 'If an account exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const record = await this.findValidToken(dto.token, 'password_reset');
    const hashedPassword = await argon2.hash(dto.password);

    // All or nothing: new password, token used up, every session killed.
    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ password: hashedPassword })
        .where(eq(schema.users.id, record.userId));

      await tx
        .delete(schema.verificationTokens)
        .where(
          and(
            eq(schema.verificationTokens.userId, record.userId),
            eq(schema.verificationTokens.type, 'password_reset'),
          ),
        );

      // The old password may be compromised, so log out everywhere.
      await tx
        .delete(schema.sessions)
        .where(eq(schema.sessions.userId, record.userId));
    });

    return { message: 'Password reset successfully. Please log in again.' };
  }

  async changePassword(
    userId: string,
    currentSessionId: string,
    dto: ChangePasswordDto,
  ) {
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId));

    const valid = await argon2.verify(user.password, dto.currentPassword);
    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await argon2.hash(dto.newPassword);

    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ password: hashedPassword })
        .where(eq(schema.users.id, userId));

      // Kill every OTHER session, keep this one alive.
      await tx
        .delete(schema.sessions)
        .where(
          and(
            eq(schema.sessions.userId, userId),
            ne(schema.sessions.hashedSessionId, hashToken(currentSessionId)),
          ),
        );
    });

    return { message: 'Password changed successfully' };
  }
}
