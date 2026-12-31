import {
  Inject,
  Injectable,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { and, eq, gt, ne } from 'drizzle-orm';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { createHash, randomBytes } from 'crypto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
    private mailService: MailService,
  ) {}

  async signUp(dto: SignUpDto) {
    // 1. Check the email isn't already taken
    const [existing] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    // 2. Hash the password. argon2 salts automatically.
    const hashedPassword = await argon2.hash(dto.password);

    // 3. Create a verification token. The raw one goes in the email,
    //    only its hash goes in the database.
    const token = randomBytes(32).toString('hex');
    const hashedToken = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours

    // 4. Save the user and the token, and send the email, as one unit.
    //    If the email fails, nothing is saved, so the user can just try again.
    const user = await this.db.transaction(async (tx) => {
      const [user] = await tx
        .insert(schema.users)
        .values({
          name: dto.name,
          email: dto.email,
          password: hashedPassword,
        })
        .returning();

      await tx.insert(schema.verificationTokens).values({
        token: hashedToken,
        type: 'email_verification',
        userId: user.id,
        expiresAt,
      });

      await this.mailService.sendVerificationEmail(
        user.email,
        user.name,
        token,
      );

      return user;
    });

    const { password: _password, ...safeUser } = user;
    return safeUser;
  }

  async verifyEmail(token: string) {
    // We stored only the hash, so hash what the user sent and look that up
    const hashedToken = createHash('sha256').update(token).digest('hex');

    const [record] = await this.db
      .select()
      .from(schema.verificationTokens)
      .where(
        and(
          eq(schema.verificationTokens.token, hashedToken),
          eq(schema.verificationTokens.type, 'email_verification'),
          gt(schema.verificationTokens.expiresAt, new Date()),
        ),
      );

    if (!record) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    // Mark the email verified and delete the token, both or neither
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

  async resendVerification(dto: ResendVerificationDto) {
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));

    // Only unverified accounts get a new link
    if (user && !user.emailVerified) {
      const token = randomBytes(32).toString('hex');
      const hashedToken = createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours

      // Replace any older link, so only the newest one works
      await this.db.transaction(async (tx) => {
        await tx
          .delete(schema.verificationTokens)
          .where(
            and(
              eq(schema.verificationTokens.userId, user.id),
              eq(schema.verificationTokens.type, 'email_verification'),
            ),
          );

        await tx.insert(schema.verificationTokens).values({
          token: hashedToken,
          type: 'email_verification',
          userId: user.id,
          expiresAt,
        });
      });

      // Same as forgot password: send in the background, so the response
      // time doesn't reveal which emails are registered.
      void this.mailService
        .sendVerificationEmail(user.email, user.name, token)
        .catch((err: Error) => this.logger.error(err.message));
    }

    // Same answer either way
    return {
      message: 'If that account needs verification, a new link has been sent',
    };
  }

  async signIn(dto: SignInDto) {
    // 1. Find the user by email
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));

    // 2. Verify the password. Same generic error whether the user
    //    doesn't exist OR the password is wrong.
    if (!user || !(await argon2.verify(user.password, dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. The password is right, but the account isn't allowed in yet
    if (!user.emailVerified) {
      throw new ForbiddenException('Please verify your email first');
    }

    // 4. Create a session: raw id for the cookie, hashed id for the DB
    const sessionId = randomBytes(32).toString('hex');
    const hashedSessionId = createHash('sha256')
      .update(sessionId)
      .digest('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days

    await this.db.insert(schema.sessions).values({
      hashedSessionId,
      userId: user.id,
      expiresAt,
    });

    // 5. Return the RAW session id so the controller can set the cookie
    const { password: _password, ...safeUser } = user;
    return { user: safeUser, sessionId };
  }

  async signOut(sessionId?: string) {
    // No cookie? Nothing to delete, but logout should still succeed.
    if (sessionId) {
      const hashedSessionId = createHash('sha256')
        .update(sessionId)
        .digest('hex');

      await this.db
        .delete(schema.sessions)
        .where(eq(schema.sessions.hashedSessionId, hashedSessionId));
    }

    return { message: 'Logged out successfully' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email));

    if (user) {
      const token = randomBytes(32).toString('hex');
      const hashedToken = createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

      await this.db.insert(schema.verificationTokens).values({
        token: hashedToken, // store the hash, email the raw token
        type: 'password_reset',
        userId: user.id,
        expiresAt,
      });

      // Send it in the background, without await. Waiting for the email
      // would make this request slower for real accounts, and that delay
      // alone would reveal which emails are registered.
      // If it fails, we log it, and the caller never knows.
      void this.mailService
        .sendPasswordResetEmail(user.email, user.name, token)
        .catch((err: Error) => this.logger.error(err.message));
    }

    // Same answer either way: don't reveal which emails are registered.
    return { message: 'If an account exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    // Hash the incoming token and find a valid, unexpired reset token
    const hashedToken = createHash('sha256').update(dto.token).digest('hex');

    const [record] = await this.db
      .select()
      .from(schema.verificationTokens)
      .where(
        and(
          eq(schema.verificationTokens.token, hashedToken),
          eq(schema.verificationTokens.type, 'password_reset'),
          gt(schema.verificationTokens.expiresAt, new Date()),
        ),
      );

    if (!record) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await argon2.hash(dto.password);

    // All or nothing: new password, every reset link used up, every session killed
    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ password: hashedPassword })
        .where(eq(schema.users.id, record.userId));

      // Delete ALL of this user's reset tokens, not just this one.
      // Otherwise an older reset email would still work.
      await tx
        .delete(schema.verificationTokens)
        .where(
          and(
            eq(schema.verificationTokens.userId, record.userId),
            eq(schema.verificationTokens.type, 'password_reset'),
          ),
        );

      // The old password may be compromised, so log out every device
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
    // Load the user, because we need their current password hash
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId));

    // Prove it's really them: a stolen session alone isn't enough
    const valid = await argon2.verify(user.password, dto.currentPassword);
    if (!valid) {
      // 400, not 401. A 401 means "you're not signed in", and a frontend
      // would log the user out over a typo.
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await argon2.hash(dto.newPassword);
    const currentHashed = createHash('sha256')
      .update(currentSessionId)
      .digest('hex');

    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ password: hashedPassword })
        .where(eq(schema.users.id, userId));

      // Log out every OTHER device, keep this one signed in
      await tx
        .delete(schema.sessions)
        .where(
          and(
            eq(schema.sessions.userId, userId),
            ne(schema.sessions.hashedSessionId, currentHashed),
          ),
        );
    });

    return { message: 'Password changed successfully' };
  }
}
