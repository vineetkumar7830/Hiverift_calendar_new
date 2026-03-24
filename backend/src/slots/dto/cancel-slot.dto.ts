import { IsString, IsNotEmpty } from 'class-validator';

export class CancelSlotDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}
