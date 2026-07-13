import { Controller, Post, Body } from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('api/email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('test')
  async testEmail(@Body() body: { email: string; name?: string }) {
    const result = await this.emailService.sendWelcomeEmail(
      body.email,
      body.name || 'Test User'
    );
    return {
      success: result.success,
      message: result.success ? 'Test email sent successfully' : 'Email sending failed',
      details: result,
    };
  }

  @Post('test-opportunity')
  async testOpportunityAlert(@Body() body: { email: string }) {
    const result = await this.emailService.sendOpportunityAlert(body.email, {
      title: 'Google Research Fellowship 2025',
      organization: 'Google Research',
      deadline: '2025-12-31',
      summary: 'Fully funded research fellowship for early-career researchers in AI and Machine Learning.',
      slug: 'google-research-fellowship-2025',
      type: 'Fellowship',
    });
    return {
      success: result.success,
      message: result.success ? 'Test opportunity alert sent' : 'Email sending failed',
      details: result,
    };
  }

  @Post('test-admin')
  async testAdminAlert(@Body() body: { message: string }) {
    const result = await this.emailService.sendAdminAlert(
      'Test Admin Alert',
      body.message || 'This is a test admin alert from LaunchDesk.',
      'high'
    );
    return {
      success: result.success,
      message: result.success ? 'Test admin alert sent' : 'Email sending failed',
      details: result,
    };
  }
}