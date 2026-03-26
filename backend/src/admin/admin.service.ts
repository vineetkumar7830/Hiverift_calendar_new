import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Booking, BookingDocument } from '../schemas/booking.schema';
import {
  SlotConfig,
  ConfigDocument,
} from '../schemas/config.schema';
import { ToggleSlotDto } from './dto/toggle-slot.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(SlotConfig.name) private configModel: Model<ConfigDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Admin login — validates against .env credentials, returns JWT
   */
  async login(email: string, password: string) {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');

    console.log('Login attempt:', { email, password });
    console.log('Expected:', { adminEmail, adminPassword });

    if (email !== adminEmail || password !== adminPassword) {
      console.error('Invalid credentials mismatch');
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email, role: 'admin' };
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '24h',
    });

    return { token, message: 'Login successful' };
  }

  /**
   * Get all bookings sorted by date/time descending (admin history)
   */
  async getAllBookings() {
    return this.bookingModel
      .find()
      .sort({ date: -1, startTime: -1 })
      .lean();
  }

  /**
   * Toggle a slot block/unblock for a specific date
   */
  async toggleSlot(dto: ToggleSlotDto) {
    let config = await this.configModel.findOne({ date: dto.date });

    if (!config) {
      config = await this.configModel.create({
        date: dto.date,
        blockedSlots: [],
        isFullDayBlocked: false,
      });
    }

    if (dto.action === 'block') {
      if (!config.blockedSlots.includes(dto.time)) {
        config.blockedSlots.push(dto.time);
      }
    } else {
      config.blockedSlots = config.blockedSlots.filter((t) => t !== dto.time);
    }

    await config.save();

    return {
      message: `Slot ${dto.time} on ${dto.date} ${dto.action}ed successfully`,
      blockedSlots: config.blockedSlots,
    };
  }

  /**
   * Get config (blocked slots) for a specific date
   */
  async getConfig(date: string) {
    const config = await this.configModel.findOne({ date }).lean();
    return config || { date, blockedSlots: [], isFullDayBlocked: false };
  }
}
