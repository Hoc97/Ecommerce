import { createKeyv } from '@keyv/redis';
import { CacheOptions } from '@nestjs/cache-manager';
import { registerAs } from '@nestjs/config';

export default registerAs('redis', (): CacheOptions => {
  const url = process.env.REDIS_URI;
  const ttl = +(process.env.REDIS_TTL || 0);

  return {
    stores: [
      createKeyv({
        url,
        username: process.env.REDIS_USERNAME || undefined,
        password: process.env.REDIS_PASSWORD || undefined,
      }),
    ],
    ttl,
  };
});
