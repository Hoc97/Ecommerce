import { Module } from '@nestjs/common';
// import { LoggerService } from './logger.service';

@Module({
  providers: [],
  exports: [], // 👈 cho phép các module khác sử dụng
})
export class SharedModule {}
