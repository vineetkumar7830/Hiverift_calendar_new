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
exports.SlotsController = void 0;
const common_1 = require("@nestjs/common");
const slots_service_1 = require("./slots.service");
const book_slot_dto_1 = require("./dto/book-slot.dto");
const cancel_slot_dto_1 = require("./dto/cancel-slot.dto");
let SlotsController = class SlotsController {
    slotsService;
    constructor(slotsService) {
        this.slotsService = slotsService;
    }
    getAvailableSlots(date) {
        return this.slotsService.getAvailableSlots(date);
    }
    bookSlot(bookSlotDto) {
        return this.slotsService.bookSlot(bookSlotDto);
    }
    cancelSlot(cancelSlotDto) {
        return this.slotsService.cancelSlot(cancelSlotDto.token);
    }
};
exports.SlotsController = SlotsController;
__decorate([
    (0, common_1.Get)('available'),
    __param(0, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SlotsController.prototype, "getAvailableSlots", null);
__decorate([
    (0, common_1.Post)('book'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [book_slot_dto_1.BookSlotDto]),
    __metadata("design:returntype", void 0)
], SlotsController.prototype, "bookSlot", null);
__decorate([
    (0, common_1.Patch)('cancel'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cancel_slot_dto_1.CancelSlotDto]),
    __metadata("design:returntype", void 0)
], SlotsController.prototype, "cancelSlot", null);
exports.SlotsController = SlotsController = __decorate([
    (0, common_1.Controller)('api/slots'),
    __metadata("design:paramtypes", [slots_service_1.SlotsService])
], SlotsController);
//# sourceMappingURL=slots.controller.js.map