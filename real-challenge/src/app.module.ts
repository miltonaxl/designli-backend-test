import { Module } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { MulterModule } from '@nestjs/platform-express';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EmailParserModule } from './email-parser/email-parser.module';

/**
 * Root application module for Real Challenge
 * Configures the main application dependencies and modules
 */
@Module({
    imports: [
        MulterModule.register({
            dest: './uploads',
        }),
        EmailParserModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_PIPE,
            useClass: ValidationPipe,
        },
    ],
})
export class AppModule { }
