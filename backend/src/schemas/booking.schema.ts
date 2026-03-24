import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true })
  date: string; // YYYY-MM-DD

  @Prop({ required: true })
  startTime: string; // "10:00"

  @Prop({ required: true })
  endTime: string; // "10:30"

  @Prop({
    type: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      desc: { type: String, default: '' },
    },
    required: true,
  })
  userDetails: {
    name: string;
    email: string;
    phone: string;
    desc: string;
  };

  @Prop({ type: [String], default: [] })
  guests: string[];

  @Prop({
    required: true,
    enum: ['booked', 'cancelled', 'rescheduled'],
    default: 'booked',
  })
  status: string;

  @Prop({ required: true })
  token: string; // UUID for public cancel/reschedule
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

// Unique compound index: only one "booked" slot per date+time
BookingSchema.index(
  { date: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'booked' },
  },
);
