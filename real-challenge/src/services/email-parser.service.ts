import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import * as MailParser from 'mailparser';
import { ParsedEmail, EmailAttachment, RawEmailData } from '../interfaces/email.interface';
import { FileHandlerService } from './file-handler.service';
import { JsonExtractorService } from './json-extractor.service';
import { WebScraperService } from './web-scraper.service';
import { ProcessingOptions } from '../interfaces/email.interface';

/**
 * Email Parser Service
 * Main service for parsing emails and extracting JSON data from multiple sources
 */
@Injectable()
export class EmailParserService {
    private readonly logger = new Logger(EmailParserService.name);

    constructor(
        private readonly fileHandlerService: FileHandlerService,
        private readonly jsonExtractorService: JsonExtractorService,
        private readonly webScraperService: WebScraperService,
    ) { }

    /**
     * Parse email and extract JSON data
     * Main method that orchestrates the entire email parsing process
     * 
     * @param emailSource - Source of the email (file path or URL)
     * @param sourceType - Type of source (file or url)
     * @param options - Processing options
     * @returns Promise with parsed email data and extracted JSON
     */
    async parseEmailAndExtractJson(
        emailSource: string,
        sourceType: 'file' | 'url',
        options: ProcessingOptions
    ): Promise<any> {
        const startTime = Date.now();
        this.logger.log(`Starting email parsing from ${sourceType}: ${emailSource}`);

        try {
            // Step 1: Load email data
            const rawEmailData = await this.loadEmailData(emailSource, sourceType);

            // Step 2: Parse email
            const parsedEmail = await this.parseEmail(rawEmailData);

            // Step 3: Extract JSON using multiple methods
            const jsonResult = await this.extractJsonFromEmail(parsedEmail, options);

            // Step 4: Build response
            const processingTime = Date.now() - startTime;
            const result = this.buildResponse(jsonResult, parsedEmail, processingTime, options);

            this.logger.log(`Email parsing completed successfully in ${processingTime}ms`);
            return result;

        } catch (error) {
            this.logger.error(`Error parsing email: ${error.message}`, error.stack);
            throw error;
        }
    }

    /**
     * Load email data from file or URL
     * 
     * @param emailSource - Source of the email
     * @param sourceType - Type of source
     * @returns Promise with raw email data
     */
    private async loadEmailData(emailSource: string, sourceType: 'file' | 'url'): Promise<RawEmailData> {
        if (sourceType === 'file') {
            return await this.fileHandlerService.loadEmailFromFile(emailSource);
        } else {
            return await this.fileHandlerService.loadEmailFromUrl(emailSource);
        }
    }

    /**
     * Parse email using mail-parser library
     * 
     * @param rawEmailData - Raw email data
     * @returns Promise with parsed email
     */
    private async parseEmail(rawEmailData: RawEmailData): Promise<ParsedEmail> {
        try {
            const parsed = await MailParser.simpleParser(rawEmailData.content);

            const parsedEmail: ParsedEmail = {
                subject: parsed.subject || 'No Subject',
                from: this.formatEmailAddress(parsed.from),
                to: parsed.to ? this.formatEmailAddresses(parsed.to) : undefined,
                date: parsed.date || new Date(),
                messageId: parsed.messageId,
                contentType: parsed.contentType || 'text/plain',
                text: parsed.text,
                html: parsed.html,
                attachments: this.processAttachments(parsed.attachments || []),
                headers: parsed.headers || {},
                size: rawEmailData.size || 0
            };

            this.logger.log(`Email parsed successfully: ${parsedEmail.subject}`);
            return parsedEmail;

        } catch (error) {
            this.logger.error(`Error parsing email: ${error.message}`);
            throw new BadRequestException(`Failed to parse email: ${error.message}`);
        }
    }

    /**
     * Extract JSON from email using multiple methods
     * Tries different extraction methods in order of preference
     * 
     * @param parsedEmail - Parsed email data
     * @param options - Processing options
     * @returns Promise with JSON extraction result
     */
    private async extractJsonFromEmail(parsedEmail: ParsedEmail, options: ProcessingOptions): Promise<any> {
        const extractionAttempts = [
            () => this.jsonExtractorService.extractFromAttachments(parsedEmail.attachments),
            () => this.jsonExtractorService.extractFromEmailBody(parsedEmail),
            () => this.jsonExtractorService.extractFromLinks(parsedEmail, options)
        ];

        for (let i = 0; i < extractionAttempts.length; i++) {
            try {
                this.logger.log(`Attempting JSON extraction method ${i + 1}`);
                const result = await extractionAttempts[i]();

                if (result && result.success) {
                    this.logger.log(`JSON extraction successful using method ${i + 1}`);
                    return result;
                }
            } catch (error) {
                this.logger.warn(`Extraction method ${i + 1} failed: ${error.message}`);
            }
        }

        throw new BadRequestException('No valid JSON data could be extracted from the email');
    }

    /**
     * Build final response object
     * 
     * @param jsonResult - JSON extraction result
     * @param parsedEmail - Parsed email data
     * @param processingTime - Processing time in milliseconds
     * @param options - Processing options
     * @returns Formatted response object
     */
    private buildResponse(jsonResult: any, parsedEmail: ParsedEmail, processingTime: number, options: ProcessingOptions): any {
        return {
            success: true,
            data: {
                jsonData: jsonResult.jsonData,
                source: jsonResult.source,
                emailInfo: {
                    subject: parsedEmail.subject,
                    from: parsedEmail.from,
                    to: parsedEmail.to,
                    date: parsedEmail.date.toISOString(),
                    attachmentsCount: parsedEmail.attachments.length,
                    messageId: parsedEmail.messageId,
                    contentType: parsedEmail.contentType,
                    size: parsedEmail.size
                },
                processingInfo: {
                    parsedAt: new Date().toISOString(),
                    processingTime,
                    extractionMethod: jsonResult.source.type,
                    attempts: 1,
                    notes: `Successfully extracted JSON using ${jsonResult.source.type} method`,
                    processedUrls: jsonResult.source.url ? [jsonResult.source.url] : []
                }
            },
            message: 'Email parsed successfully and JSON extracted',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Process email attachments
     * 
     * @param attachments - Raw attachments from mail-parser
     * @returns Processed attachment array
     */
    private processAttachments(attachments: any[]): EmailAttachment[] {
        return attachments.map(attachment => ({
            filename: attachment.filename || 'unknown',
            contentType: attachment.contentType || 'application/octet-stream',
            size: attachment.size || 0,
            content: attachment.content,
            contentId: attachment.cid,
            cid: attachment.cid,
            disposition: attachment.contentDisposition
        }));
    }

    /**
     * Format single email address
     * 
     * @param emailAddress - Email address object or string
     * @returns Formatted email address string
     */
    private formatEmailAddress(emailAddress: any): string {
        if (typeof emailAddress === 'string') {
            return emailAddress;
        }
        if (emailAddress && emailAddress.text) {
            return emailAddress.text;
        }
        if (emailAddress && emailAddress.address) {
            return emailAddress.address;
        }
        return 'unknown@example.com';
    }

    /**
     * Format multiple email addresses
     * 
     * @param emailAddresses - Array of email address objects or strings
     * @returns Array of formatted email address strings
     */
    private formatEmailAddresses(emailAddresses: any): string[] {
        if (Array.isArray(emailAddresses)) {
            return emailAddresses.map(addr => this.formatEmailAddress(addr));
        }
        return [this.formatEmailAddress(emailAddresses)];
    }

    /**
     * Validate email source
     * 
     * @param emailSource - Email source to validate
     * @param sourceType - Type of source
     */
    async validateEmailSource(emailSource: string, sourceType: 'file' | 'url'): Promise<void> {
        if (!emailSource || emailSource.trim() === '') {
            throw new BadRequestException('Email source is required');
        }

        if (sourceType === 'file') {
            await this.fileHandlerService.validateFilePath(emailSource);
        } else {
            await this.fileHandlerService.validateUrl(emailSource);
        }
    }
}
