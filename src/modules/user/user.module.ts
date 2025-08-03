import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchema } from 'src/models/schema/user.schema';
import { AuthModule } from '../auth/auth.module';
import { AdminGuard } from '../auth/guards/admin.guard';
import { UserController } from './user.controller';
import { UserService } from './user.service';
const userService = [UserService];

@Module({
  imports: [MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]), AuthModule],
  controllers: [UserController],
  providers: [UserService, AdminGuard],
  exports: [UserService, AdminGuard],
})
export class UserModule {}
