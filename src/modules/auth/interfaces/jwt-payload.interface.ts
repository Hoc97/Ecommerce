import { Types } from 'mongoose';
import { ENUM_USER_ROLES } from '../enum/user.roles.enum';

// Base payload interface with common properties
export interface BaseJwtPayload {
  sub: Types.ObjectId | string; // User ID
  iat?: number; // Issued at timestamp
  exp?: number; // Expiration timestamp
}

// Access token payload
export interface JwtAccessPayload extends BaseJwtPayload {
  email: string;
  role: ENUM_USER_ROLES;
  firstName?: string;
  lastName?: string;
}

export interface JwtRefreshPayload extends BaseJwtPayload {
  refreshTokenId?: string;
}

export interface AuthTokenPayload {
  accessToken?: string;
  refreshToken?: string;
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
  };
}

export interface DecodedToken {
  sub: Types.ObjectId;
  email?: string;
  role?: string;
  iat: number;
  exp: number;
}
