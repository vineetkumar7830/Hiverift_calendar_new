import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { ToggleSlotDto } from './dto/toggle-slot.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('api/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.adminService.login(body.email, body.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('bookings')
  getAllBookings() {
    return this.adminService.getAllBookings();
  }

  @UseGuards(JwtAuthGuard)
  @Post('toggle-slot')
  toggleSlot(@Body() toggleSlotDto: ToggleSlotDto) {
    return this.adminService.toggleSlot(toggleSlotDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('config')
  getConfig(@Query('date') date: string) {
    return this.adminService.getConfig(date);
  }
}
