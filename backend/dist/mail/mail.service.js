"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let MailService = class MailService {
    configService;
    transporter;
    constructor(configService) {
        this.configService = configService;
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('SMTP_HOST'),
            port: this.configService.get('SMTP_PORT'),
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASS'),
            },
        });
    }
    async sendBookingConfirmation(booking) {
        const frontendUrl = this.configService.get('FRONTEND_URL');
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
                from: this.configService.get('SMTP_FROM'),
                to: booking.userDetails.email,
                subject: `Booking Confirmed – ${booking.date} at ${booking.startTime}`,
                html,
            });
        }
        catch (error) {
            console.error('Failed to send confirmation email:', error.message);
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MailService);
//# sourceMappingURL=mail.service.js.map