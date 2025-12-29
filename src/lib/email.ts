import { Resend } from 'resend';

import { ErrorLogger } from '../shared/utils/errorHandling';

interface EmailPreview {
  to: string;
  subject: string;
  html: string;
  timestamp?: string;
  type: string;
  url?: string;
  createdAt?: Date;
  expiresAt?: Date;
}

// Extend global namespace for email preview storage
declare global {
  var emailPreviews: Map<string, EmailPreview> | undefined;
}

interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
}

export class EmailService {
  private readonly resend: Resend | null = null;

  // Check these dynamically to support testing
  private get isDev() {
    return process.env.NODE_ENV !== 'production';
  }

  private get useDevPreview() {
    return process.env.EMAIL_DEV_PREVIEW === 'true';
  }

  constructor() {
    if (process.env.RESEND_API_KEY) {
      this.resend = new Resend(process.env.RESEND_API_KEY);
      ErrorLogger.info('Resend initialized with API key', 'EMAIL_SERVICE');
    } else {
      ErrorLogger.warn('No RESEND_API_KEY found', 'EMAIL_SERVICE');
    }

    ErrorLogger.info(
      `Email service configuration: isDev=${this.isDev}, ` +
      `useDevPreview=${this.useDevPreview}, ` +
      `hasResendKey=${!!process.env.RESEND_API_KEY}`,
      'EMAIL_SERVICE'
    );

    if (this.isDev && this.useDevPreview) {
      ErrorLogger.info('Email dev preview mode enabled - emails will show in browser', 'EMAIL_SERVICE');
    } else if (this.isDev) {
      ErrorLogger.info('Email dev mode with Resend - emails will be sent', 'EMAIL_SERVICE');
    } else {
      ErrorLogger.info('Production email mode - using Resend', 'EMAIL_SERVICE');
    }
  }

  // Helper function to extract reset link from HTML
  private extractResetLink(html: string): string | null {
    const linkMatch = html.match(/href="([^"]*\/auth\/reset-password\/[^"]*)"/);
    return linkMatch?.[1] ?? null;
  }

  // Helper function to create dev preview
  private createDevPreview(
    template: EmailTemplate,
    type: string
  ): { success: boolean; previewUrl: string; resetLink?: string } {
    const PREVIEW_ID_LENGTH = 15;
    const PREVIEW_ID_BASE = 36;
    const PREVIEW_ID_START = 2;
    const PREVIEW_EXPIRY_MINUTES = 10;
    const SECONDS_PER_MINUTE = 60;
    const MILLISECONDS_PER_SECOND = 1000;

    const previewId = Math.random().toString(PREVIEW_ID_BASE).substring(PREVIEW_ID_START, PREVIEW_ID_LENGTH) +
      Math.random().toString(PREVIEW_ID_BASE).substring(PREVIEW_ID_START, PREVIEW_ID_LENGTH);

    global.emailPreviews = global.emailPreviews ?? new Map();
    global.emailPreviews.set(previewId, {
      ...template,
      type,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + PREVIEW_EXPIRY_MINUTES * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND)
    });

    const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
    const previewUrl = `${baseUrl}/api/dev/email-preview-html/${previewId}`;

    const resetLink = type === 'password-reset' ?
      this.extractResetLink(template.html) : null;

    ErrorLogger.info(`${type} Email Preview created: ${previewId}`, 'EMAIL_SERVICE');
    ErrorLogger.info(`Email preview to: ${template.to}`, 'EMAIL_SERVICE');
    if (resetLink) {
      ErrorLogger.info('Reset link extracted for preview', 'EMAIL_SERVICE');
    }

    return { success: true, previewUrl, ...(resetLink ? { resetLink } : {}) };
  }

  // Helper function to send via Resend
  private async sendViaResend(
    template: EmailTemplate,
    type: string
  ): Promise<{
    success: boolean;
    resetLink?: string;
    emailId?: string;
    error?: string;
  }> {
    if (!this.resend) {
      return { success: false, error: 'Resend client not initialized' };
    }

    const fromEmail = process.env.FROM_EMAIL ?? 'onboarding@resend.dev';
    const fromName = process.env.FROM_NAME ?? 'Porcupine';
    const fullFromAddress = `${fromName} <${fromEmail}>`;

    const emailPayload = {
      from: fullFromAddress,
      to: template.to,
      subject: template.subject,
      html: template.html,
    };

    ErrorLogger.info(`Sending ${type} email to: ${template.to}`, 'EMAIL_SERVICE');

    const { data, error } = await this.resend.emails.send(emailPayload);

    if (error) {
      const errorMessage = JSON.stringify(error);
      ErrorLogger.error(`Resend returned error: ${errorMessage}`, 'EMAIL_SERVICE');
      const errorObj = error instanceof Error ? error : null;
      if (errorObj) {
        ErrorLogger.error('Resend API error', 'EMAIL_SERVICE', errorObj);
      }
      return { success: false, error: errorMessage };
    }

    ErrorLogger.info(
      `Email sent via Resend: ${type} to ${template.to}, ID: ${data?.id}`,
      'EMAIL_SERVICE'
    );

    const resetLink = type === 'password-reset' ?
      this.extractResetLink(template.html) : null;

    return {
      success: true,
      ...(resetLink ? { resetLink } : {}),
      ...(data?.id ? { emailId: data.id } : {})
    };
  }


  async sendMagicLinkEmail(data: {
    to: string;
    magicLink: string;
    expiresAt: Date;
  }): Promise<{ success: boolean; previewUrl?: string; error?: string }> {
    const template = this.generateMagicLinkTemplate(data);
    return this.sendEmail(template, 'magic-link');
  }

  async sendPasswordResetEmail(data: {
    to: string;
    name: string;
    resetLink: string;
    expiresAt: Date;
  }): Promise<{
    success: boolean;
    previewUrl?: string;
    resetLink?: string;
    error?: string;
  }> {
    const template = this.generatePasswordResetTemplate(data);
    return this.sendEmail(template, 'password-reset');
  }

  async sendWelcomeEmail(data: {
    to: string;
    name: string;
  }): Promise<{ success: boolean; previewUrl?: string; error?: string }> {
    const template = this.generateWelcomeTemplate(data);
    return this.sendEmail(template, 'welcome');
  }


  private async sendEmail(
    template: EmailTemplate,
    type: string
  ): Promise<{
    success: boolean;
    previewUrl?: string;
    resetLink?: string;
    emailId?: string;
  }> {
    if (this.isDev && this.useDevPreview) {
      return this.createDevPreview(template, type);
    }

    if (this.resend) {
      return this.sendViaResend(template, type);
    }

    ErrorLogger.error(
      'No email service configured. Set RESEND_API_KEY environment ' +
      'variable or enable EMAIL_DEV_PREVIEW.',
      'EMAIL_SERVICE'
    );
    return { success: false };
  }


  // Helper function to generate email styles
  private getEmailStyles(): string {
    return `
      body { 
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        background-color: #f7f7f7;
      }
      .container {
        background: white;
        border-radius: 8px;
        padding: 32px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      .header {
        text-align: center;
        margin-bottom: 32px;
      }
      .logo {
        font-size: 24px;
        font-weight: bold;
        color: #2563eb;
        margin-bottom: 8px;
      }
      .title {
        font-size: 24px;
        font-weight: 600;
        color: #1f2937;
        margin-bottom: 16px;
      }
      .subtitle {
        color: #6b7280;
        margin-bottom: 24px;
      }
      .cta-button {
        display: inline-block;
        background: #2563eb;
        color: white;
        padding: 12px 24px;
        text-decoration: none;
        border-radius: 6px;
        font-weight: 600;
        margin: 24px 0;
        text-align: center;
      }
      .cta-button:hover {
        background: #1d4ed8;
      }
      .footer {
        margin-top: 32px;
        padding-top: 24px;
        border-top: 1px solid #e5e7eb;
        font-size: 14px;
        color: #6b7280;
        text-align: center;
      }
      .link {
        color: #2563eb;
        text-decoration: none;
      }
      .expiry-warning {
        background: #fef3cd;
        border: 1px solid #f59e0b;
        border-radius: 4px;
        padding: 12px;
        margin: 16px 0;
        font-size: 14px;
        color: #92400e;
      }
      .security-info {
        background: #f3f4f6;
        border-radius: 6px;
        padding: 16px;
        margin: 24px 0;
        font-size: 14px;
        color: #374151;
      }
    `;
  }

  // Helper function to format expiry date
  private formatExpiryDate(expiresAt: Date): string {
    return expiresAt.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Helper function to generate magic link HTML body
  private generateMagicLinkHtmlBody(magicLink: string, expiryFormatted: string, to: string): string {
    return `
      <div class="container">
        <div class="header">
          <div class="logo">📚 Porcupine</div>
          <h1 class="title">Sign in to Porcupine</h1>
          <p class="subtitle">
            Click the button below to sign in to your account. No password required!
          </p>
        </div>
        
        <div style="text-align: center;">
          <a href="${magicLink}" class="cta-button">
            Sign In to Porcupine
          </a>
        </div>
        
        <div class="expiry-warning">
          ⏰ <strong>Important:</strong> This magic link expires on ${expiryFormatted}
        </div>
        
        <p>
          This magic link will automatically sign you in to Porcupine. If you didn't request this link, 
          you can safely ignore this email.
        </p>
        
        <p>
          If you're having trouble with the button above, you can copy and paste this link into your browser:
          <br>
          <a href="${magicLink}" class="link">${magicLink}</a>
        </p>
        
        <div class="footer">
          <p>
            This magic link was sent to ${to}. If you didn't request this, you can safely ignore this email.
          </p>
          <p>
            Questions? Reply to this email or contact our support team.
          </p>
        </div>
      </div>
    `;
  }

  // Helper function to generate password reset HTML body
  private generatePasswordResetHtmlBody(
    name: string,
    resetLink: string,
    expiryFormatted: string,
    to: string
  ): string {
    return `
      <div class="container">
        <div class="header">
          <div class="logo">📚 Porcupine</div>
          <h1 class="title">Reset Your Password</h1>
          <p class="subtitle">
            Hi ${name}, we received a request to reset your password.
          </p>
        </div>
        
        <div style="text-align: center;">
          <a href="${resetLink}" class="cta-button">
            Reset My Password
          </a>
        </div>
        
        <div class="expiry-warning">
          ⏰ <strong>Important:</strong> This password reset link expires on ${expiryFormatted}
        </div>
        
        <div class="security-info">
          <strong>🔒 Security Note:</strong> If you didn't request a password reset, please ignore this email. 
          Your account remains secure and no changes have been made.
        </div>
        
        <p>
          Click the button above to set a new password for your Porcupine account. You'll be able to 
          choose a new password and sign in immediately.
        </p>
        
        <p>
          If you're having trouble with the button above, you can copy and paste this link into your browser:
          <br>
          <a href="${resetLink}" class="link">${resetLink}</a>
        </p>
        
        <div class="footer">
          <p>
            This password reset was requested for ${to}. If you didn't make this request, you can safely ignore this email.
          </p>
          <p>
            Questions? Reply to this email or contact our support team.
          </p>
        </div>
      </div>
    `;
  }

  private generateMagicLinkTemplate(data: {
    to: string;
    magicLink: string;
    expiresAt: Date;
  }): EmailTemplate {
    const expiryFormatted = this.formatExpiryDate(data.expiresAt);

    return {
      to: data.to,
      subject: 'Your magic link to sign in to Porcupine',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Magic Link - Porcupine</title>
          <style>
            ${this.getEmailStyles()}
          </style>
        </head>
        <body>
          ${this.generateMagicLinkHtmlBody(data.magicLink, expiryFormatted, data.to)}
        </body>
        </html>
      `
    };
  }

  private generatePasswordResetTemplate(data: {
    to: string;
    name: string;
    resetLink: string;
    expiresAt: Date;
  }): EmailTemplate {
    const expiryFormatted = this.formatExpiryDate(data.expiresAt);

    return {
      to: data.to,
      subject: 'Reset your Porcupine password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset - Porcupine</title>
          <style>
            ${this.getEmailStyles()}
          </style>
        </head>
        <body>
          ${this.generatePasswordResetHtmlBody(data.name, data.resetLink, expiryFormatted, data.to)}
        </body>
        </html>
      `
    };
  }

  private generateWelcomeTemplate(data: {
    to: string;
    name: string;
  }): EmailTemplate {
    const appUrl = process.env.APP_URL ?? 'http://localhost:3000';
    const appName = process.env.APP_NAME ?? 'Porcupine';

    return {
      to: data.to,
      subject: `Welcome to ${appName}, ${data.name}!`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f7f7f7;">
          <div style="background: white; border-radius: 8px; padding: 32px;">
            <div style="text-align: center; margin-bottom: 32px;">
              <h1 style="color: #2563eb; margin-bottom: 8px;">📚 ${appName}</h1>
              <h2 style="color: #1f2937; margin-bottom: 16px;">Welcome to ${appName}!</h2>
              <p style="color: #6b7280;">Hi ${data.name}, thanks for joining our reading community!</p>
            </div>
            
            <div style="background: #f3f4f6; border-radius: 6px; padding: 20px; margin: 24px 0;">
              <h3>What you can do with ${appName}:</h3>
              <p>📖 Track articles, books, and papers you want to read</p>
              <p>📝 Create reading lists and organize your content</p>
              <p>⏰ Manage your reading queue</p>
              <p>👥 Follow other readers and discover new content</p>
              <p>📊 Track your reading progress and history</p>
            </div>
            
            <div style="text-align: center; margin: 24px 0;">
              <a href="${appUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
                Start Reading
              </a>
            </div>
            
            <p>We're excited to have you join our community of readers. Start by adding some content to your library or exploring what others are reading.</p>
            
            <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; text-align: center;">
              <p>Happy reading!</p>
              <p>The ${appName} Team</p>
            </div>
          </div>
        </div>
      `
    };
  }
}

export const emailService = new EmailService();