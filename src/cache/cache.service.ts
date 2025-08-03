import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cache: Cache) {}

  async get<T>(key: string): Promise<T | null> {
    return await this.cache.get<T | null>(key);
  }

  // tts: set ttl in seconds
  async set<T>(key: string, value: T, ttl = 0): Promise<void> {
    await this.cache.set(key, value, ttl * 1000);
  }

  async del(key: string): Promise<void> {
    await this.cache.del(key);
  }
}
