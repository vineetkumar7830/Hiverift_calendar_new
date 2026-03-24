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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const booking_schema_1 = require("../schemas/booking.schema");
const config_schema_1 = require("../schemas/config.schema");
let AdminService = class AdminService {
    bookingModel;
    configModel;
    jwtService;
    configService;
    constructor(bookingModel, configModel, jwtService, configService) {
        this.bookingModel = bookingModel;
        this.configModel = configModel;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async login(email, password) {
        const adminEmail = this.configService.get('ADMIN_EMAIL');
        const adminPassword = this.configService.get('ADMIN_PASSWORD');
        if (email !== adminEmail || password !== adminPassword) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const payload = { email, role: 'admin' };
        const token = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_SECRET'),
            expiresIn: '24h',
        });
        return { token, message: 'Login successful' };
    }
    async getAllBookings() {
        return this.bookingModel
            .find()
            .sort({ date: -1, startTime: -1 })
            .lean();
    }
    async toggleSlot(dto) {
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
        }
        else {
            config.blockedSlots = config.blockedSlots.filter((t) => t !== dto.time);
        }
        await config.save();
        return {
            message: `Slot ${dto.time} on ${dto.date} ${dto.action}ed successfully`,
            blockedSlots: config.blockedSlots,
        };
    }
    async getConfig(date) {
        const config = await this.configModel.findOne({ date }).lean();
        return config || { date, blockedSlots: [], isFullDayBlocked: false };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __param(1, (0, mongoose_1.InjectModel)(config_schema_1.SlotConfig.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        jwt_1.JwtService,
        config_1.ConfigService])
], AdminService);
//# sourceMappingURL=admin.service.js.map