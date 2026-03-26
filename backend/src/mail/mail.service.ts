import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('MAIL_HOST');
    const port = this.configService.get<number>('MAIL_PORT');
    const user = this.configService.get<string>('MAIL_USER');

    console.log(`📧 Initializing MailService for ${host}:${port} (User: ${user})`);

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: this.configService.get<string>('MAIL_SECURE') === 'true',
      auth: {
        user,
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  async sendBookingConfirmation(booking: any): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const cancelLink = `${frontendUrl}/cancel?token=${booking.token}`;
    
    // Formatting Date: "Wednesday, March 25, 2026"
    const [year, month, day] = booking.date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const formattedDate = dateObj.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });

    // Formatting Time: "06:00pm"
    const [h, m] = booking.startTime.split(':').map(Number);
    const timeSuffix = h >= 12 ? 'pm' : 'am';
    const displayHour = h % 12 || 12;
    const formattedTime = `${displayHour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}${timeSuffix}`;
    
    const bannerMonth = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    const bannerDay = dateObj.getDate();

    // Google Calendar Link
    const gCalStart = booking.date.replace(/-/g, '') + 'T' + booking.startTime.replace(/:/g, '') + '00';
    const gCalEnd = booking.date.replace(/-/g, '') + 'T' + booking.endTime.replace(/:/g, '') + '00';
    const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Hiverift Team Consultation & Live Demo')}&dates=${gCalStart}/${gCalEnd}&details=${encodeURIComponent(booking.userDetails.desc || 'Join our experts to simplify data management.')}&location=${encodeURIComponent('+91 78301 43063')}&ctz=Asia/Kolkata`;

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; color: #1a1a1a; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <!-- Blue Banner (Calendar Summary Style) -->
        <div style="background-color: #f8fbff; padding: 24px; border-bottom: 1px solid #e5e7eb; display: flex; align-items: flex-start; gap: 16px;">
          <div style="flex: 1;">
            <p style="margin: 0; font-size: 14px; font-weight: bold; color: #1a1a1a;">${formattedDate.split(',')[0]}, ${formattedTime}</p>
            <p style="margin: 4px 0 12px 0; font-size: 18px; font-weight: bold; color: #1a1a1a;">Hiverift Team Consultation & Live Demo with Support Team</p>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
              <span style="font-size: 12px; color: #6b7280;">📅 No events on this date</span>
            </div>
            <a href="${googleCalendarUrl}" target="_blank" style="display: inline-block; padding: 10px 20px; background-color: #006192; color: #ffffff; text-decoration: none; border-radius: 20px; font-size: 14px; font-weight: bold;">Add to Calendar</a>
          </div>
          <div style="width: 60px; height: 60px; background-color: #eef2ff; border-radius: 8px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center;">
              <div style="font-size: 10px; color: #6366f1; font-weight: bold; text-transform: uppercase;">${bannerMonth}</div>
              <div style="font-size: 24px; color: #1a1a1a; font-weight: bold; line-height: 1;">${bannerDay}</div>
            </div>
          </div>
        </div>

        <div style="padding: 40px 20px; text-align: center;">
          <div style="margin-bottom: 32px; text-align: center;">
            <div style="width: 44px; height: 44px; background-color: #000000; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #ffffff; font-weight: bold; font-size: 18px; line-height: 44px; margin: 0 auto;">HT</div>
          </div>
          
          <div style="text-align: left; max-width: 480px; margin: 0 auto;">
            <p style="font-size: 16px; margin-bottom: 24px;">Hi ${booking.userDetails.name},</p>
            
            <p style="font-size: 16px; line-height: 1.5; margin-bottom: 24px;">
              This is a friendly reminder that your <strong>Hiverift Team Consultation & Live Demo with Support Team</strong> is at <strong>${formattedTime} (India Standard Time)</strong> on <strong>${formattedDate}</strong>.
            </p>

            <div style="margin-bottom: 24px;">
              <p style="margin: 0; font-weight: bold; font-size: 16px;">Location:</p>
              <p style="margin: 4px 0 0 0; font-size: 16px;">+91 78301 43063</p>
            </div>

            <p style="font-size: 16px; line-height: 1.5; margin-bottom: 24px; color: #374151;">
              Book a personalized demo with our experts at Hiverift Team and simplify data management with seamless Import, Export, and Delete features. Easily migrate, automate, and sync with QuickBooks. Schedule now and get started!
            </p>

            <div style="margin-bottom: 32px;">
              <p style="margin: 0; font-weight: bold; font-size: 16px;">Questions</p>
              <p style="margin: 4px 0 0 0; font-weight: bold; font-size: 16px;">Please share anything that will help prepare for our meeting.</p>
              <p style="margin: 4px 0 0 0; font-size: 16px; color: #4b5563;">${booking.userDetails.desc || 'No notes provided'}</p>
            </div>

            <div style="border-top: 1px dashed #e5e7eb; padding-top: 24px; margin-top: 32px;">
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280; font-weight: bold;">Cancellation Policy</p>
              <p style="margin: 0 0 24px 0; font-weight: bold; font-size: 16px;">Make changes to this event:</p>
              
              <div style="display: block; margin-bottom: 32px;">
                <a href="${frontendUrl}/reschedule?token=${booking.token}" style="display: inline-block; padding: 10px 32px; border: 1px solid #d1d5db; color: #1a1a1a; text-decoration: none; border-radius: 4px; font-size: 14px; font-weight: 600; margin-right: 12px;">Reschedule</a>
                <a href="${cancelLink}" style="display: inline-block; padding: 10px 32px; border: 1px solid #d1d5db; color: #1a1a1a; text-decoration: none; border-radius: 4px; font-size: 14px; font-weight: 600;">Cancel</a>
              </div>
            </div>

            <div style="margin-top: 40px; text-align: center;">
              <a href="#" style="font-size: 12px; color: #9ca3af; text-decoration: underline;">Unsubscribe from notifications about this event</a>
            </div>
          </div>
        </div>
      </div>
    `;

    // Generate ICS string (Local Time for IST)
    const icsDate = booking.date.replace(/-/g, '');
    const icsStart = booking.startTime.replace(/:/g, '') + '00';
    const icsEnd = booking.endTime.replace(/:/g, '') + '00';
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hiverift//Calendar//EN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:${booking.id}@hiverift.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;TZID=Asia/Kolkata:${icsDate}T${icsStart}`,
      `DTEND;TZID=Asia/Kolkata:${icsDate}T${icsEnd}`,
      'SUMMARY:Hiverift Team Consultation & Live Demo',
      `DESCRIPTION:Join our experts to simplify data management with Import, Export, and Delete features.\n\nNotes: ${booking.userDetails.desc || 'None'}`,
      'LOCATION:+91 78301 43063',
      `ORGANIZER;CN=Support Team:mailto:notifications@dancingnumbers.com`,
      `ATTENDEE;RSVP=TRUE;CN=${booking.userDetails.name}:mailto:${booking.userDetails.email}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Reminder: Hiverift Team Consultation',
      'TRIGGER:-PT15M', // 15 minutes before
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('MAIL_FROM') || '"Support Team" <notifications@dancingnumbers.com>',
        to: booking.userDetails.email,
        subject: `Reminder: Hiverift Team Consultation & Live Demo with Support Team at ${formattedTime} (India Standard Time) on ${formattedDate}`,
        html,
        icalEvent: {
          filename: 'invitation.ics',
          method: 'REQUEST',
          content: icsContent,
        }
      });
    } catch (error) {
      console.error('❌ Failed to send confirmation email:', {
        to: booking.userDetails.email,
        error: error.message,
        stack: error.stack,
      });
    }
  }
}
