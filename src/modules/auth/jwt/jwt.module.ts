import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule as NestJwtModule } from '@nestjs/jwt';
import { JwtServiceCustom } from './jwt.service';

@Module({
  imports: [
    NestJwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async () => ({}),
    }),
  ],
  providers: [JwtServiceCustom],
  exports: [JwtServiceCustom, NestJwtModule],
})
export class JwtModule {}
