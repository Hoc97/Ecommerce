import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchema } from '../../models/schema/user.schema';
import { SeederService } from './seeder.service';

@Module({
  imports: [ConfigModule, MongooseModule.forFeature([{ name: 'User', schema: UserSchema }])],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
