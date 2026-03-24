import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class ToggleSlotDto {
  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  time: string; // "14:00"

  @IsIn(['block', 'unblock'])
  action: 'block' | 'unblock';
}
