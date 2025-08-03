import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { USER_MESSAGES } from '../../common/constants/messages';
import { UserDocument } from '../../models/schema/user.schema';
import { ENUM_USER_ROLES } from '../auth/enum/user.roles.enum';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectModel('User') private readonly userModel: Model<UserDocument>,
    private readonly configService: ConfigService,
  ) {}

  async seedAdmin() {
    try {
      const adminEmail = this.configService.getOrThrow('app.seedAdmin');
      const existingAdmin = await this.userModel.findOne({ email: adminEmail });

      if (existingAdmin) {
        this.logger.log(USER_MESSAGES.ADMIN_ALREADY_EXISTS);
        return;
      }
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(this.configService.getOrThrow('app.seedAdminPassword'), salt);

      const admin = new this.userModel({
        email: adminEmail,
        password: hashedPassword,
        roles: ENUM_USER_ROLES.ADMIN,
        firstName: 'Super',
        lastName: 'Admin',
        emailConfirmed: true,
      });

      await admin.save();

      this.logger.log(USER_MESSAGES.ADMIN_CREATED);
    } catch (error) {
      this.logger.error(`Failed to seed admin user: ${error.message}`, error.stack);
    }
  }
}
