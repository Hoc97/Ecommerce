import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'], // Adjust logging levels as needed
    });
    // Optionally, you can set up logging or other configurations here
  }
  async onModuleInit() {
    await this.$connect();
  }

  //   get client() {
  //     return this.prismaClient;
  //   }
}
