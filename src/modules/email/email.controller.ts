import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SendEmailService } from './send-email/service/send-email.service';

@Controller('email')
@ApiTags('Email')
export class EmailController {
  constructor(private readonly sendEmailService: SendEmailService) {}
}
