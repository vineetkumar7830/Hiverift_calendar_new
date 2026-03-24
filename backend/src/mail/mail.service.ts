import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendBookingConfirmation(booking: any): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const cancelLink = `${frontendUrl}/cancel?token=${booking.token}`;

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a2e; color: #e0e0e0; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; text-align: center;">
          <h1 style="margin: 0; color: #fff; font-size: 24px;">📅 Booking Confirmed!</h1>
        </div>
        <div style="padding: 32px;">
          <p style="font-size: 16px; margin-bottom: 24px;">Hi <strong>${booking.userDetails.name}</strong>, your meeting has been scheduled.</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr><td style="padding: 8px 0; color: #a0a0b8;">Date</td><td style="padding: 8px 0; font-weight: bold;">${booking.date}</td></tr>
            <tr><td style="padding: 8px 0; color: #a0a0b8;">Time</td><td style="padding: 8px 0; font-weight: bold;">${booking.startTime} – ${booking.endTime}</td></tr>
            ${booking.guests?.length ? `<tr><td style="padding: 8px 0; color: #a0a0b8;">Guests</td><td style="padding: 8px 0;">${booking.guests.join(', ')}</td></tr>` : ''}
            ${booking.userDetails.desc ? `<tr><td style="padding: 8px 0; color: #a0a0b8;">Description</td><td style="padding: 8px 0;">${booking.userDetails.desc}</td></tr>` : ''}
          </table>
          <div style="text-align: center; margin-top: 24px;">
            <a href="${cancelLink}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #ef4444, #dc2626); color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Cancel / Reschedule</a>
          </div>
          <p style="font-size: 12px; color: #6b7280; margin-top: 24px; text-align: center;">
            Cancellation must be made at least 2 hours before the meeting start time.
          </p>
        </div>
      </div>
    `;

    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM'),
        to: booking.userDetails.email,
        subject: `Booking Confirmed – ${booking.date} at ${booking.startTime}`,
        html,
      });
    } catch (error) {
      console.error('Failed to send confirmation email:', error.message);
    }
  }
}
