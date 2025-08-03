import { Module } from '@nestjs/common';
import { EmailController } from './email.controller';
import { SendEmailService } from './send-email/service/send-email.service';

@Module({
  providers: [SendEmailService],
  controllers: [EmailController],
  exports: [SendEmailService],
})
export class EmailModule {}
