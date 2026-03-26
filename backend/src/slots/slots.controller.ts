import {
  Controller,
  Get,
  Post,
  Patch,
  Query,
  Body,
} from '@nestjs/common';
import { SlotsService } from './slots.service';
import { BookSlotDto } from './dto/book-slot.dto';
import { CancelSlotDto } from './dto/cancel-slot.dto';
import { RescheduleSlotDto } from './dto/reschedule-slot.dto';

@Controller('api/slots')
export class SlotsController {
  constructor(private readonly slotsService: SlotsService) {}

  @Get('available')
  getAvailableSlots(@Query('date') date: string) {
    return this.slotsService.getAvailableSlots(date);
  }

  @Post('book')
  bookSlot(@Body() bookSlotDto: BookSlotDto) {
    return this.slotsService.bookSlot(bookSlotDto);
  }

  @Patch('cancel')
  cancelSlot(@Body() cancelSlotDto: CancelSlotDto) {
    return this.slotsService.cancelSlot(cancelSlotDto.token);
  }

  @Patch('reschedule')
  rescheduleSlot(@Body() rescheduleSlotDto: RescheduleSlotDto) {
    return this.slotsService.rescheduleSlot(rescheduleSlotDto);
  }
}
