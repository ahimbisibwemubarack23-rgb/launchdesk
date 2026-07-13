import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface EmailOptions {
  to: string | string[];
  from: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: this.configService.get('SMTP_SECURE') === 'true',
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      rateDelta: 1000,
      rateLimit: 10,
    });

    this.transporter.verify((error, success) => {
      if (error) {
        this.logger.error('SMTP Connection Failed:', error);
      } else {
        this.logger.log('SMTP Server is ready to send emails');
      }
    });
  }

  async sendWelcomeEmail(email: string, name: string) {
    const appUrl = this.configService.get('APP_URL');
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to LaunchDesk</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 3px solid #2563eb; }
          .logo { font-size: 28px; font-weight: bold; color: #2563eb; }
          .content { padding: 30px 20px; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🚀 LaunchDesk</div>
        </div>
        <div class="content">
          <h1>Welcome aboard, ${name}! 👋</h1>
          <p>You've just taken the first step toward building better businesses, faster.</p>
          <h3>Here's what you can do right now:</h3>
          <ul>
            <li>📊 Access 50+ business tools, calculators & generators</li>
            <li>🎯 Discover grants, scholarships, jobs & competitions</li>
            <li>📚 Learn from practical business guides and articles</li>
            <li>💾 Save and bookmark everything you find useful</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${appUrl}/dashboard" class="button">Go to Dashboard →</a>
          </div>
          <p style="font-size: 14px; color: #6b7280;">
            PS: Everything is 100% free. No hidden fees. Just tools that help you build.
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} LaunchDesk. All rights reserved.</p>
          <p style="font-size: 12px;">
            <a href="${appUrl}/privacy" style="color: #2563eb;">Privacy Policy</a> · 
            <a href="${appUrl}/unsubscribe" style="color: #2563eb;">Unsubscribe</a>
          </p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      from: this.configService.get('EMAIL_FROM_NO_REPLY'),
      subject: `🚀 Welcome to LaunchDesk, ${name}!`,
      html,
      text: `
        Welcome to LaunchDesk, ${name}! 🚀
        
        You've just taken the first step toward building better businesses, faster.
        
        Here's what you can do right now:
        - 📊 Access 50+ business tools, calculators & generators
        - 🎯 Discover grants, scholarships, jobs & competitions
        - 📚 Learn from practical business guides and articles
        - 💾 Save and bookmark everything you find useful
        
        Get started: ${appUrl}/dashboard
        
        PS: Everything is 100% free. No hidden fees. Just tools that help you build.
      `,
    });
  }

  async sendOpportunityAlert(
    email: string,
    opportunity: {
      title: string;
      organization: string;
      deadline: string;
      summary: string;
      slug: string;
      type: string;
    }
  ) {
    const appUrl = this.configService.get('APP_URL');
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>New Opportunity Alert</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 3px solid #2563eb; }
          .badge { display: inline-block; background: #2563eb; color: white; padding: 4px 12px; border-radius: 20px; font-size: 14px; font-weight: 600; }
          .deadline { background: #fef3c7; padding: 10px 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin: 15px 0; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🚀 LaunchDesk</div>
        </div>
        <div class="content">
          <span class="badge">${opportunity.type}</span>
          <h2>${opportunity.title}</h2>
          <p><strong>Organization:</strong> ${opportunity.organization}</p>
          <div class="deadline">
            <strong>⏰ Deadline:</strong> ${new Date(opportunity.deadline).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
          <h3>Summary</h3>
          <p>${opportunity.summary}</p>
          <div style="text-align: center;">
            <a href="${appUrl}/opportunities/${opportunity.slug}" class="button">View Full Details →</a>
          </div>
          <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
            💡 Tip: Save this opportunity to your dashboard to track your application progress.
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} LaunchDesk. All rights reserved.</p>
          <p style="font-size: 12px;">
            <a href="${appUrl}/unsubscribe" style="color: #2563eb;">Unsubscribe from alerts</a>
          </p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      from: this.configService.get('EMAIL_FROM_SYSTEM'),
      subject: `🔔 New ${opportunity.type}: ${opportunity.title}`,
      html,
      text: `
        🔔 New ${opportunity.type}: ${opportunity.title}
        
        Organization: ${opportunity.organization}
        Deadline: ${new Date(opportunity.deadline).toLocaleDateString()}
        
        Summary:
        ${opportunity.summary}
        
        View full details: ${appUrl}/opportunities/${opportunity.slug}
        
        💡 Tip: Save this opportunity to track your application progress.
      `,
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const appUrl = this.configService.get('APP_URL');
    const resetLink = `${appUrl}/reset-password?token=${token}`;
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Reset Password</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 3px solid #2563eb; }
          .content { padding: 30px 20px; }
          .warning { background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin: 20px 0; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🔐 LaunchDesk</div>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>We received a request to reset the password for your LaunchDesk account.</p>
          <div style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password →</a>
          </div>
          <div class="warning">
            <strong>⚠️ This link expires in 24 hours.</strong><br>
            If you didn't request this, you can safely ignore this email.
          </div>
          <p style="font-size: 14px; color: #6b7280;">
            For security, this link can only be used once.
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} LaunchDesk. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      from: this.configService.get('EMAIL_FROM_NO_REPLY'),
      subject: '🔐 Reset Your LaunchDesk Password',
      html,
      text: `
        Reset Your LaunchDesk Password
        
        We received a request to reset your password.
        
        Click here to reset: ${resetLink}
        
        ⚠️ This link expires in 24 hours.
        
        If you didn't request this, please ignore this email.
      `,
    });
  }

  async sendAdminAlert(subject: string, message: string, priority: 'low' | 'medium' | 'high' = 'medium') {
    const adminEmail = this.configService.get('EMAIL_FROM_ADMIN');
    const priorityColors = {
      low: '#6b7280',
      medium: '#f59e0b',
      high: '#ef4444',
    };
    const priorityLabels = {
      low: 'ℹ️ Low',
      medium: '⚠️ Medium',
      high: '🚨 High',
    };

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Admin Alert</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 3px solid #2563eb; }
          .priority { display: inline-block; background: ${priorityColors[priority]}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 14px; font-weight: 600; }
          .content { padding: 30px 20px; background: #f9fafb; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🛡️ LaunchDesk Admin</div>
        </div>
        <div class="content">
          <span class="priority">${priorityLabels[priority]}</span>
          <h2>${subject}</h2>
          <div style="white-space: pre-wrap;">${message}</div>
          <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">
            Time: ${new Date().toLocaleString()}
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} LaunchDesk. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: adminEmail,
      from: this.configService.get('EMAIL_FROM_SYSTEM'),
      subject: `[${priority.toUpperCase()}] ${subject}`,
      html,
      text: `
        [${priority.toUpperCase()}] ${subject}
        
        ${message}
        
        Time: ${new Date().toLocaleString()}
      `,
    });
  }

  private async sendEmail(options: EmailOptions) {
    try {
      const mailOptions = {
        from: options.from,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>/g, ''),
      };

      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${options.to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      this.logger.error(`Email sending failed to ${options.to}:`, error);
      return { success: false, error: error.message };
    }
  }
}