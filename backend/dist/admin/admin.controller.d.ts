import { AdminService } from './admin.service';
import { ToggleSlotDto } from './dto/toggle-slot.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    login(body: {
        email: string;
        password: string;
    }): Promise<{
        token: string;
        message: string;
    }>;
    getAllBookings(): Promise<(import("../schemas/booking.schema").Booking & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    toggleSlot(toggleSlotDto: ToggleSlotDto): Promise<{
        message: string;
        blockedSlots: string[];
    }>;
    getConfig(date: string): Promise<(import("../schemas/config.schema").SlotConfig & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | {
        date: string;
        blockedSlots: never[];
        isFullDayBlocked: false;
    }>;
}
