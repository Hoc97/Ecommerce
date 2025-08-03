import { Schema, Types } from 'mongoose';
import { ENUM_USER_ROLES } from '../../modules/auth/enum/user.roles.enum';
export type UserDocument = User & Document;

export class User {
  _id: Types.ObjectId;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  emailConfirmed: boolean;
  confirmationToken: string | null;
  forgotPasswordToken: string | null;
  hashType: string | null;
  roles: ENUM_USER_ROLES;
  accessToken: string | null;
  refreshToken: string | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    emailConfirmed: { type: Boolean, default: false },
    roles: { type: String, default: ENUM_USER_ROLES.CUSTOMER, index: true },
    confirmationToken: { type: String, default: null },
    forgotPasswordToken: { type: String, default: null },
    hashType: { type: String, default: null },
    accessToken: { type: String, default: null },
    refreshToken: { type: String, default: null },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
  },
).set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
  },
});
