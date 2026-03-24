import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ConfigDocument = SlotConfig & Document;

@Schema({ timestamps: true })
export class SlotConfig {
  @Prop({ required: true, unique: true })
  date: string; // YYYY-MM-DD

  @Prop({ type: [String], default: [] })
  blockedSlots: string[]; // ["14:00", "14:30"]

  @Prop({ default: false })
  isFullDayBlocked: boolean;
}

export const SlotConfigSchema = SchemaFactory.createForClass(SlotConfig);
