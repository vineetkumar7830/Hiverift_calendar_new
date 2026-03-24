"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlotsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const uuid_1 = require("uuid");
const booking_schema_1 = require("../schemas/booking.schema");
const config_schema_1 = require("../schemas/config.schema");
const mail_service_1 = require("../mail/mail.service");
let SlotsService = class SlotsService {
    bookingModel;
    configModel;
    mailService;
    constructor(bookingModel, configModel, mailService) {
        this.bookingModel = bookingModel;
        this.configModel = configModel;
        this.mailService = mailService;
    }
    generateAllSlots() {
        const slots = [];
        for (let h = 10; h < 19; h++) {
            slots.push(`${h.toString().padStart(2, '0')}:00`);
            if (h < 18 || (h === 18 && true)) {
                slots.push(`${h.toString().padStart(2, '0')}:30`);
            }
        }
        return slots.filter((slot) => {
            const [hh, mm] = slot.split(':').map(Number);
            const endMinutes = hh * 60 + mm + 30;
            return endMinutes <= 19 * 60;
        });
    }
    getEndTime(startTime) {
        const [h, m] = startTime.split(':').map(Number);
        const totalMinutes = h * 60 + m + 30;
        const endH = Math.floor(totalMinutes / 60);
        const endM = totalMinutes % 60;
        return `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    }
    async getAvailableSlots(date) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new common_1.BadRequestException('Invalid date format. Use YYYY-MM-DD');
        }
        const allSlots = this.generateAllSlots();
        const bookedSlots = await this.bookingModel
            .find({ date, status: 'booked' })
            .select('startTime')
            .lean();
        const bookedTimes = new Set(bookedSlots.map((b) => b.startTime));
        const config = await this.configModel.findOne({ date }).lean();
        const blockedTimes = new Set(config?.blockedSlots || []);
        const isFullDayBlocked = config?.isFullDayBlocked || false;
        if (isFullDayBlocked) {
            return { date, slots: [], isFullDayBlocked: true };
        }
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
            if (date !== todayStr)
                return true;
            const [h, m] = time.split(':').map(Number);
            return h * 60 + m > currentHour * 60 + currentMinute;
        })
            .map((time) => ({
            startTime: time,
            endTime: this.getEndTime(time),
            available: true,
        }));
        const allSlotDetails = allSlots.map((time) => {
            const isBooked = bookedTimes.has(time);
            const isBlocked = blockedTimes.has(time);
            const isPast = date === todayStr &&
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
    async bookSlot(dto) {
        const endTime = this.getEndTime(dto.startTime);
        const config = await this.configModel.findOne({ date: dto.date }).lean();
        if (config?.isFullDayBlocked) {
            throw new common_1.BadRequestException('This day is fully blocked');
        }
        if (config?.blockedSlots?.includes(dto.startTime)) {
            throw new common_1.BadRequestException('This slot is blocked by admin');
        }
        const now = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
        const todayStr = istNow.toISOString().split('T')[0];
        if (dto.date === todayStr) {
            const [h, m] = dto.startTime.split(':').map(Number);
            if (h * 60 + m <= istNow.getHours() * 60 + istNow.getMinutes()) {
                throw new common_1.BadRequestException('Cannot book a slot in the past');
            }
        }
        if (dto.date < todayStr) {
            throw new common_1.BadRequestException('Cannot book a slot in the past');
        }
        const token = (0, uuid_1.v4)();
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
        }
        catch (error) {
            if (error.code === 11000) {
                throw new common_1.ConflictException('This slot is already booked');
            }
            throw error;
        }
    }
    async cancelSlot(token) {
        const booking = await this.bookingModel.findOne({ token, status: 'booked' });
        if (!booking) {
            throw new common_1.BadRequestException('Booking not found or already cancelled');
        }
        const now = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
        const [h, m] = booking.startTime.split(':').map(Number);
        const bookingDate = new Date(booking.date + 'T00:00:00');
        bookingDate.setHours(h, m, 0, 0);
        const diffMs = bookingDate.getTime() - istNow.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);
        if (diffHours < 2) {
            throw new common_1.BadRequestException('Cancellation must be done at least 2 hours before the meeting');
        }
        booking.status = 'cancelled';
        await booking.save();
        return { message: 'Booking cancelled successfully' };
    }
};
exports.SlotsService = SlotsService;
exports.SlotsService = SlotsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __param(1, (0, mongoose_1.InjectModel)(config_schema_1.SlotConfig.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mail_service_1.MailService])
], SlotsService);
//# sourceMappingURL=slots.service.js.map