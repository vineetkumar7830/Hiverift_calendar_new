import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Booking, BookingDocument } from '../schemas/booking.schema';
import { SlotConfig, ConfigDocument } from '../schemas/config.schema';
import { ToggleSlotDto } from './dto/toggle-slot.dto';
export declare class AdminService {
    private bookingModel;
    private configModel;
    private jwtService;
    private configService;
    constructor(bookingModel: Model<BookingDocument>, configModel: Model<ConfigDocument>, jwtService: JwtService, configService: ConfigService);
    login(email: string, password: string): Promise<{
        token: string;
        message: string;
    }>;
    getAllBookings(): Promise<(Booking & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    toggleSlot(dto: ToggleSlotDto): Promise<{
        message: string;
        blockedSlots: string[];
    }>;
    getConfig(date: string): Promise<(SlotConfig & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | {
        date: string;
        blockedSlots: never[];
        isFullDayBlocked: false;
    }>;
}
