import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
  }

  private renderTemplate(name: string, data: Record<string, unknown>) {
    const filePath = path.join(__dirname, 'templates', `${name}.hbs`);
    const source = fs.readFileSync(filePath, 'utf-8');
    const template = Handlebars.compile(source);
    return template(data);
  }

  async sendVerificationEmail(to: string, name: string, token: string) {
    // The link opens a frontend page, which then calls POST /auth/verify.
    const verifyUrl = `${this.configService.get('FRONTEND_URL')}/verify-email?token=${token}`;

    const html = this.renderTemplate('verification', { name, verifyUrl });

    // Resend doesn't throw on failure, it returns { error }.
    const { error } = await this.resend.emails.send({
      from: this.configService.get<string>('EMAIL_FROM')!,
      to,
      subject: 'Verify your email',
      html,
    });

    if (error) {
      throw new Error(`Email to ${to} failed: ${error.message}`);
    }
  }

  async sendPasswordResetEmail(to: string, name: string, token: string) {
    // Same idea as verification: the link opens the frontend's reset page,
    // which sends the token and the new password to POST /auth/reset-password.
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;

    const html = this.renderTemplate('password-reset', { name, resetUrl });

    const { error } = await this.resend.emails.send({
      from: this.configService.get<string>('EMAIL_FROM')!,
      to,
      subject: 'Reset your password',
      html,
    });

    if (error) {
      throw new Error(`Email to ${to} failed: ${error.message}`);
    }
  }
}
