import { Module } from '@nestjs/common';
import { EmailParserController } from './email-parser.controller';
import { EmailParserService } from '../services/email-parser.service';
import { FileHandlerService } from '../services/file-handler.service';
import { JsonExtractorService } from '../services/json-extractor.service';
import { WebScraperService } from '../services/web-scraper.service';

/**
 * Email Parser Module
 * Handles all email parsing functionality including controllers, services, and utilities
 */
@Module({
    controllers: [EmailParserController],
    providers: [
        EmailParserService,
        FileHandlerService,
        JsonExtractorService,
        WebScraperService,
    ],
    exports: [
        EmailParserService,
        FileHandlerService,
        JsonExtractorService,
        WebScraperService,
    ],
})
export class EmailParserModule { }
