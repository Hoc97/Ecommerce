import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    SharedModule, // Assuming SharedModule is defined in src/shared/shared.module.ts
    // SentryModule.forRoot(),
    // ConfigModule.forRoot({
    //   isGlobal: true,
    //   load: [app, sendgrid, mongo, redis],
    // }),
    // CacheModule,
    // MongooseModule.forRootAsync({
    //   inject: [ConfigService],
    //   useFactory: (configService: ConfigService) =>
    //     configService.get<MongooseModuleFactoryOptions>('mongo') as MongooseModuleFactoryOptions,
    // }),
    // EmailModule,
    // UserModule,
    // AuthModule,
    // SeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
