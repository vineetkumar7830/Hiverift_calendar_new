import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Booking, BookingDocument } from '../schemas/booking.schema';
import {
  SlotConfig,
  ConfigDocument,
} from '../schemas/config.schema';
import { BookSlotDto } from './dto/book-slot.dto';
import { RescheduleSlotDto } from './dto/reschedule-slot.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class SlotsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(SlotConfig.name) private configModel: Model<ConfigDocument>,
    private mailService: MailService,
  ) {}

  /**
   * Generate all 30-min slot start times from 10:00 to 18:30
   */
  private generateAllSlots(): string[] {
    const slots: string[] = [];
    for (let h = 10; h < 19; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00`);
      slots.push(`${h.toString().padStart(2, '0')}:15`);
      slots.push(`${h.toString().padStart(2, '0')}:30`);
      slots.push(`${h.toString().padStart(2, '0')}:45`);
    }
    // Filter to only include slots where endTime <= 19:00
    return slots.filter((slot) => {
      const [hh, mm] = slot.split(':').map(Number);
      const endMinutes = hh * 60 + mm + 15;
      return endMinutes <= 19 * 60; // end by 7 PM
    });
  }

  /**
   * Compute end time given a start time string
   */
  private getEndTime(startTime: string): string {
    const [h, m] = startTime.split(':').map(Number);
    const totalMinutes = h * 60 + m + 15;
    const endH = Math.floor(totalMinutes / 60);
    const endM = totalMinutes % 60;
    return `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
  }

  /**
   * Get available slots for a given date
   */
  async getAvailableSlots(date: string) {
    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD');
    }

    const allSlots = this.generateAllSlots();

    // Get booked slots
    const bookedSlots = await this.bookingModel
      .find({ date, status: 'booked' })
      .select('startTime')
      .lean();
    const bookedTimes = new Set(bookedSlots.map((b) => b.startTime));

    // Get blocked slots from config
    const config = await this.configModel.findOne({ date }).lean();
    const blockedTimes = new Set(config?.blockedSlots || []);
    const isFullDayBlocked = config?.isFullDayBlocked || false;

    if (isFullDayBlocked) {
      return { date, slots: [], isFullDayBlocked: true };
    }

    // If today, filter out past times (IST)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
    const todayStr = istNow.toISOString().split('T')[0];
    const currentHour = istNow.getHours();
    const currentMinute = istNow.getMinutes();

    const availableSlots = allSlots
      .filter((time) => !bookedTimes.has(time))
      .filter((time) => !blockedTimes.has(time))
      .filter((time) => {
        if (date !== todayStr) return true;
        const [h, m] = time.split(':').map(Number);
        return h * 60 + m > currentHour * 60 + currentMinute;
      })
      .map((time) => ({
        startTime: time,
        endTime: this.getEndTime(time),
        available: true,
      }));

    // Build full slot list showing booked/blocked status too
    const allSlotDetails = allSlots.map((time) => {
      const isBooked = bookedTimes.has(time);
      const isBlocked = blockedTimes.has(time);
      const isPast =
        date === todayStr &&
        (() => {
          const [h, m] = time.split(':').map(Number);
          return h * 60 + m <= currentHour * 60 + currentMinute;
        })();

      return {
        startTime: time,
        endTime: this.getEndTime(time),
        available: !isBooked && !isBlocked && !isPast,
        status: isPast
          ? 'past'
          : isBooked
            ? 'booked'
            : isBlocked
              ? 'blocked'
              : 'available',
      };
    });

    return { date, slots: allSlotDetails, isFullDayBlocked: false };
  }

  /**
   * Book a slot
   */
  async bookSlot(dto: BookSlotDto) {
    const endTime = this.getEndTime(dto.startTime);

    // Check if slot is blocked
    const config = await this.configModel.findOne({ date: dto.date }).lean();
    if (config?.isFullDayBlocked) {
      throw new BadRequestException('This day is fully blocked');
    }
    if (config?.blockedSlots?.includes(dto.startTime)) {
      throw new BadRequestException('This slot is blocked by admin');
    }

    // Check if slot is in the past (IST)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
    const todayStr = istNow.toISOString().split('T')[0];

    if (dto.date === todayStr) {
      const [h, m] = dto.startTime.split(':').map(Number);
      if (h * 60 + m <= istNow.getHours() * 60 + istNow.getMinutes()) {
        throw new BadRequestException('Cannot book a slot in the past');
      }
    }
    if (dto.date < todayStr) {
      throw new BadRequestException('Cannot book a slot in the past');
    }

    const token = uuidv4();

    try {
      const booking = await this.bookingModel.create({
        date: dto.date,
        startTime: dto.startTime,
        endTime,
        userDetails: {
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          desc: dto.description || '',
        },
        guests: dto.guests || [],
        status: 'booked',
        token,
      });

      // Send confirmation email (fire and forget)
      this.mailService.sendBookingConfirmation(booking);

      return {
        message: 'Booking confirmed',
        booking: {
          id: booking._id,
          date: booking.date,
          startTime: booking.startTime,
          endTime: booking.endTime,
          token: booking.token,
        },
      };
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('This slot is already booked');
      }
      throw error;
    }
  }

  /**
   * Cancel a booking by token
   */
  async cancelSlot(token: string) {
    const booking = await this.bookingModel.findOne({ token, status: 'booked' });

    if (!booking) {
      throw new BadRequestException('Booking not found or already cancelled');
    }

    // Enforce 2-hour policy (IST)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);

    const [h, m] = booking.startTime.split(':').map(Number);
    const bookingDate = new Date(booking.date + 'T00:00:00');
    bookingDate.setHours(h, m, 0, 0);

    const diffMs = bookingDate.getTime() - istNow.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 2) {
      throw new BadRequestException(
        'Cancellation must be done at least 2 hours before the meeting',
      );
    }

    booking.status = 'cancelled';
    await booking.save();

    return { message: 'Booking cancelled successfully' };
  }

  /**
   * Reschedule a booking
   */
  async rescheduleSlot(dto: RescheduleSlotDto) {
    // 1. Find existing booking
    const booking = await this.bookingModel.findOne({ token: dto.token, status: 'booked' });
    if (!booking) {
      throw new BadRequestException('Booking not found or already cancelled');
    }

    // 2. Enforce 2-hour policy for rescheduling (same as cancellation)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);

    const [hOld, mOld] = booking.startTime.split(':').map(Number);
    const bookingDate = new Date(booking.date + 'T00:00:00');
    bookingDate.setHours(hOld, mOld, 0, 0);

    const diffMs = bookingDate.getTime() - istNow.getTime();
    if (diffMs / (1000 * 60 * 60) < 2) {
      throw new BadRequestException('Rescheduling must be done at least 2 hours before the meeting');
    }

    // 3. Check availability of new slot
    const endTime = this.getEndTime(dto.startTime);
    
    // Admin block check
    const config = await this.configModel.findOne({ date: dto.date }).lean();
    if (config?.isFullDayBlocked || config?.blockedSlots?.includes(dto.startTime)) {
      throw new BadRequestException('The selected slot is currently unavailable');
    }

    // Existing booking check (excluding current booking)
    const existingOtherBooking = await this.bookingModel.findOne({
      date: dto.date,
      startTime: dto.startTime,
      status: 'booked',
      _id: { $ne: booking._id }
    });
    if (existingOtherBooking) {
      throw new ConflictException('The selected slot is already booked');
    }

    // 4. Update the booking
    booking.date = dto.date;
    booking.startTime = dto.startTime;
    booking.endTime = endTime;
    booking.status = 'booked'; // Ensure it's active
    await booking.save();

    // 5. Send NEW confirmation email
    this.mailService.sendBookingConfirmation(booking);

    return {
      message: 'Booking rescheduled successfully',
      booking: {
        id: booking._id,
        date: booking.date,
        startTime: booking.startTime,
        endTime: booking.endTime,
      }
    };
  }
}
