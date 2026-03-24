import { Model } from 'mongoose';
import { BookingDocument } from '../schemas/booking.schema';
import { ConfigDocument } from '../schemas/config.schema';
import { BookSlotDto } from './dto/book-slot.dto';
import { MailService } from '../mail/mail.service';
export declare class SlotsService {
    private bookingModel;
    private configModel;
    private mailService;
    constructor(bookingModel: Model<BookingDocument>, configModel: Model<ConfigDocument>, mailService: MailService);
    private generateAllSlots;
    private getEndTime;
    getAvailableSlots(date: string): Promise<{
        date: string;
        slots: {
            startTime: string;
            endTime: string;
            available: boolean;
            status: string;
        }[];
        isFullDayBlocked: boolean;
    }>;
    bookSlot(dto: BookSlotDto): Promise<{
        message: string;
        booking: {
            id: import("mongoose").Types.ObjectId;
            date: string;
            startTime: string;
            endTime: string;
            token: string;
        };
    }>;
    cancelSlot(token: string): Promise<{
        message: string;
    }>;
}
