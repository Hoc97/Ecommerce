import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserDocument } from '../../../models/schema/user.schema';
import { DecodedToken, JwtAccessPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel('User') private readonly userModel: Model<UserDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('app.jwtSecret'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: DecodedToken): Promise<JwtAccessPayload> {
    const user = await this.userModel.findById(payload.sub).select('_id email roles firstName lastName').lean();

    if (!user || user.isDeleted) {
      throw new UnauthorizedException('User not found or deactivated');
    }

    const result = {
      sub: user._id,
      email: user.email,
      role: user.roles,
      firstName: user.firstName,
      lastName: user.lastName,
    };
    return result;
  }
}
