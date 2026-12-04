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

  private async send(to: string, subject: string, html: string) {
    // Resend doesn't throw on failure, it returns { error }.
    // Without this check, a failed email looks like a success.
    const { error } = await this.resend.emails.send({
      from: this.configService.get<string>('EMAIL_FROM')!,
      to,
      subject,
      html,
    });

    if (error) {
      throw new Error(`Email to ${to} failed: ${error.message}`);
    }
  }

  async sendVerificationEmail(to: string, name: string, token: string) {
    // The link opens a frontend page, which then calls POST /auth/verify.
    const verifyUrl = `${this.configService.get('FRONTEND_URL')}/verify-email?token=${token}`;
    const html = this.renderTemplate('verification', { name, verifyUrl });
    await this.send(to, 'Verify your email', html);
  }

  async sendPasswordResetEmail(to: string, name: string, token: string) {
    // The link opens the frontend reset form, which calls POST /auth/reset-password.
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;
    const html = this.renderTemplate('password-reset', { name, resetUrl });
    await this.send(to, 'Reset your password', html);
  }
}
