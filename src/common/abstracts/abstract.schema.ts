import { Schema } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true, _id: true })
export abstract class AbstractDocument {
  _id: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
