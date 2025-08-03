import {
  CacheModule as CacheManagerModule,
  CacheOptions,
} from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';

@Module({
  imports: [
    CacheManagerModule.registerAsync({
      useFactory: (configService: ConfigService) =>
        configService.get<CacheOptions>('redis') as CacheOptions,
      inject: [ConfigService],
    }),
  ],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
