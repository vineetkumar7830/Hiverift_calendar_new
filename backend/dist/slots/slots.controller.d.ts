import { SlotsService } from './slots.service';
import { BookSlotDto } from './dto/book-slot.dto';
import { CancelSlotDto } from './dto/cancel-slot.dto';
export declare class SlotsController {
    private readonly slotsService;
    constructor(slotsService: SlotsService);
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
    bookSlot(bookSlotDto: BookSlotDto): Promise<{
        message: string;
        booking: {
            id: import("mongoose").Types.ObjectId;
            date: string;
            startTime: string;
            endTime: string;
            token: string;
        };
    }>;
    cancelSlot(cancelSlotDto: CancelSlotDto): Promise<{
        message: string;
    }>;
}
