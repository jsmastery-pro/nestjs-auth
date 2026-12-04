import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { OriginCheckMiddleware } from './common/middleware/origin-check.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Brute-force protection: max 5 requests per minute per IP on the
    // routes that use ThrottlerGuard (signin, signup, password reset...).
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 5 }],
      errorMessage: 'Too many requests, please try again later',
    }),
    DatabaseModule,
    AuthModule,
    MailModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Runs before every route: CSRF protection via the Origin header.
    consumer.apply(OriginCheckMiddleware).forRoutes('*path');
  }
}
