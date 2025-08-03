import { Types } from 'mongoose';
import { ENUM_USER_ROLES } from '../enum/user.roles.enum';

export interface SignInPayload {
  accessToken: string;

  refreshToken: string;
}

export interface JwtAccessGuardPayload {
  accessToken: string;

  refreshToken: string;

  user: {
    sub: Types.ObjectId;
    email: string;
    firstName: string;
    lastName: string;
    role: ENUM_USER_ROLES;
  };
}
