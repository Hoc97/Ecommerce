import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { User } from '../../../models/schema/user.schema';
import { DecodedToken, JwtRefreshPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel('User') private readonly userModel: Model<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('app.jwtRefreshSecret'),
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: DecodedToken): Promise<JwtRefreshPayload> {
    const refreshToken = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    const user = await this.userModel
      .findOne({
        _id: payload.sub,
        refreshToken: refreshToken,
        isDeleted: { $ne: true },
      })
      .select('-password');

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (user.isDeleted) {
      throw new UnauthorizedException('User not found or deactivated');
    }

    return {
      sub: user._id,
      refreshTokenId: refreshToken,
    };
  }
}
