import { Injectable, Logger } from '@nestjs/common';
import * as axios from 'axios';
import { EmailAttachment, ParsedEmail, ProcessingOptions } from '../interfaces/email.interface';
import { WebScraperService } from './web-scraper.service';
import { JsonExtractionResult } from '../interfaces/email.interface';

/**
 * JSON Extractor Service
 * Handles JSON extraction from various sources within emails
 */
@Injectable()
export class JsonExtractorService {
    private readonly logger = new Logger(JsonExtractorService.name);
    private readonly maxJsonSize = parseInt(process.env.MAX_JSON_SIZE || '1048576'); // 1MB
    private readonly supportedExtensions = ['.json', '.txt'];

    constructor(private readonly webScraperService: WebScraperService) { }

    /**
     * Extract JSON from email attachments
     * 
     * @param attachments - Email attachments
     * @returns Promise with JSON extraction result
     */
    async extractFromAttachments(attachments: EmailAttachment[]): Promise<JsonExtractionResult> {
        const startTime = Date.now();

        // Handle null or undefined attachments
        if (!attachments || attachments.length === 0) {
            return {
                success: false,
                jsonData: null,
                source: { type: 'attachment' },
                error: 'No attachments provided',
                processingTime: Date.now() - startTime
            };
        }

        for (const attachment of attachments) {
            try {
                this.logger.log(`Checking attachment: ${attachment.filename}`);

                if (this.isJsonAttachment(attachment)) {
                    const jsonData = await this.parseJsonFromBuffer(attachment.content);

                    if (jsonData) {
                        return {
                            success: true,
                            jsonData,
                            source: {
                                type: 'attachment',
                                filename: attachment.filename,
                                size: attachment.size,
                                contentType: attachment.contentType
                            },
                            processingTime: Date.now() - startTime
                        };
                    }
                }
            } catch (error) {
                this.logger.warn(`Failed to extract JSON from attachment ${attachment.filename}: ${error.message}`);
            }
        }

        return {
            success: false,
            jsonData: null,
            source: { type: 'attachment' },
            error: 'No valid JSON found in attachments',
            processingTime: Date.now() - startTime
        };
    }

    /**
     * Extract JSON from email body
     * 
     * @param parsedEmail - Parsed email data
     * @returns Promise with JSON extraction result
     */
    async extractFromEmailBody(parsedEmail: ParsedEmail): Promise<JsonExtractionResult> {
        const startTime = Date.now();

        try {
            // Try to extract JSON from HTML content
            if (parsedEmail.html) {
                const jsonData = this.extractJsonFromHtml(parsedEmail.html);
                if (jsonData) {
                    return {
                        success: true,
                        jsonData,
                        source: {
                            type: 'embedded',
                            contentType: 'text/html'
                        },
                        processingTime: Date.now() - startTime
                    };
                }
            }

            // Try to extract JSON from text content
            if (parsedEmail.text) {
                const jsonData = this.extractJsonFromText(parsedEmail.text);
                if (jsonData) {
                    return {
                        success: true,
                        jsonData,
                        source: {
                            type: 'embedded',
                            contentType: 'text/plain'
                        },
                        processingTime: Date.now() - startTime
                    };
                }
            }

            return {
                success: false,
                jsonData: null,
                source: { type: 'embedded' },
                error: 'No valid JSON found in email body',
                processingTime: Date.now() - startTime
            };

        } catch (error) {
            this.logger.error(`Error extracting JSON from email body: ${error.message}`);
            return {
                success: false,
                jsonData: null,
                source: { type: 'embedded' },
                error: error.message,
                processingTime: Date.now() - startTime
            };
        }
    }

    /**
     * Extract JSON from links in email
     * 
     * @param parsedEmail - Parsed email data
     * @param options - Processing options
     * @returns Promise with JSON extraction result
     */
    async extractFromLinks(parsedEmail: ParsedEmail, options: ProcessingOptions): Promise<JsonExtractionResult> {
        const startTime = Date.now();

        try {
            // Extract links from email content
            const links = this.extractLinksFromEmail(parsedEmail);

            for (const link of links) {
                try {
                    this.logger.log(`Checking link: ${link}`);

                    // Try direct JSON link
                    const directResult = await this.tryDirectJsonLink(link, options);
                    if (directResult.success) {
                        return directResult;
                    }

                    // Try nested link resolution
                    const nestedResult = await this.tryNestedLinkResolution(link, options);
                    if (nestedResult.success) {
                        return nestedResult;
                    }

                } catch (error) {
                    this.logger.warn(`Failed to extract JSON from link ${link}: ${error.message}`);
                }
            }

            return {
                success: false,
                jsonData: null,
                source: { type: 'link' },
                error: 'No valid JSON found in email links',
                processingTime: Date.now() - startTime
            };

        } catch (error) {
            this.logger.error(`Error extracting JSON from links: ${error.message}`);
            return {
                success: false,
                jsonData: null,
                source: { type: 'link' },
                error: error.message,
                processingTime: Date.now() - startTime
            };
        }
    }

    /**
     * Try direct JSON link
     * 
     * @param url - URL to check
     * @param options - Processing options
     * @returns Promise with extraction result
     */
    private async tryDirectJsonLink(url: string, options: ProcessingOptions): Promise<JsonExtractionResult> {
        const startTime = Date.now();

        try {
            const response = await axios.default.get(url, {
                timeout: options.timeout,
                maxRedirects: options.followRedirects ? parseInt(process.env.MAX_REDIRECTS || '5') : 0,
                headers: {
                    'User-Agent': options.userAgent
                },
                validateStatus: (status) => status < 400
            });

            // Check if response is already parsed (axios does this for application/json)
            let jsonData;
            if (typeof response.data === 'object') {
                jsonData = response.data;
            } else {
                if (response.data.length > this.maxJsonSize) {
                    throw new Error('JSON content too large');
                }
                jsonData = JSON.parse(response.data);
            }

            return {
                success: true,
                jsonData,
                source: {
                    type: 'link',
                    url,
                    contentType: response.headers['content-type'],
                    size: typeof response.data === 'string' ? response.data.length : JSON.stringify(response.data).length
                },
                processingTime: Date.now() - startTime
            };

        } catch (error) {
            return {
                success: false,
                jsonData: null,
                source: { type: 'link', url },
                error: error.message,
                processingTime: Date.now() - startTime
            };
        }
    }

    /**
     * Try nested link resolution
     * 
     * @param url - Initial URL
     * @param options - Processing options
     * @returns Promise with extraction result
     */
    private async tryNestedLinkResolution(url: string, options: ProcessingOptions): Promise<JsonExtractionResult> {
        const startTime = Date.now();

        try {
            // Scrape the page to find JSON links
            const scrapingResult = await this.webScraperService.scrapePage(url, options);

            if (scrapingResult.success && scrapingResult.jsonLinks.length > 0) {
                // Try each JSON link found
                for (const jsonLink of scrapingResult.jsonLinks) {
                    const result = await this.tryDirectJsonLink(jsonLink, options);
                    if (result.success) {
                        return {
                            ...result,
                            source: {
                                ...result.source,
                                type: 'nested_link',
                                depth: 2,
                                metadata: { originalUrl: url }
                            }
                        };
                    }
                }
            }

            return {
                success: false,
                jsonData: null,
                source: { type: 'nested_link', url },
                error: 'No valid JSON found in nested links',
                processingTime: Date.now() - startTime
            };

        } catch (error) {
            return {
                success: false,
                jsonData: null,
                source: { type: 'nested_link', url },
                error: error.message,
                processingTime: Date.now() - startTime
            };
        }
    }

    /**
     * Check if attachment is a JSON file
     * 
     * @param attachment - Email attachment
     * @returns boolean
     */
    private isJsonAttachment(attachment: EmailAttachment): boolean {
        const filename = attachment.filename.toLowerCase();
        const contentType = attachment.contentType.toLowerCase();

        return this.supportedExtensions.some(ext => filename.endsWith(ext)) ||
            contentType.includes('application/json') ||
            contentType.includes('text/json');
    }

    /**
     * Parse JSON from buffer
     * 
     * @param buffer - Buffer containing JSON data
     * @returns Parsed JSON object or null
     */
    private async parseJsonFromBuffer(buffer: Buffer): Promise<any> {
        try {
            const content = buffer.toString('utf-8');
            if (content.length > this.maxJsonSize) {
                throw new Error('JSON content too large');
            }
            return JSON.parse(content);
        } catch (error) {
            throw new Error(`Invalid JSON format: ${error.message}`);
        }
    }

    /**
     * Extract JSON from HTML content
     * 
     * @param html - HTML content
     * @returns Parsed JSON object or null
     */
    private extractJsonFromHtml(html: string): any {
        try {
            // Look for JSON in script tags
            const scriptRegex = /<script[^>]*>([^<]*\{[^}]*\}[^<]*)<\/script>/gi;
            const matches = html.match(scriptRegex);

            if (matches) {
                for (const match of matches) {
                    const jsonMatch = match.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        return JSON.parse(jsonMatch[0]);
                    }
                }
            }

            return null;
        } catch {
            return null;
        }
    }

    /**
     * Extract JSON from text content
     * 
     * @param text - Text content
     * @returns Parsed JSON object or null
     */
    private extractJsonFromText(text: string): any {
        try {
            // Look for JSON objects in text
            const jsonRegex = /\{[\s\S]*\}/g;
            const matches = text.match(jsonRegex);

            if (matches) {
                for (const match of matches) {
                    try {
                        return JSON.parse(match);
                    } catch {
                        continue;
                    }
                }
            }

            return null;
        } catch {
            return null;
        }
    }

    /**
     * Extract links from email content
     * 
     * @param parsedEmail - Parsed email data
     * @returns Array of URLs
     */
    private extractLinksFromEmail(parsedEmail: ParsedEmail): string[] {
        const links = new Set<string>();

        // Extract from HTML content
        if (parsedEmail.html) {
            const htmlLinks = this.extractLinksFromHtml(parsedEmail.html);
            htmlLinks.forEach(link => links.add(link));
        }

        // Extract from text content
        if (parsedEmail.text) {
            const textLinks = this.extractLinksFromText(parsedEmail.text);
            textLinks.forEach(link => links.add(link));
        }

        return Array.from(links);
    }

    /**
     * Extract links from HTML content
     * 
     * @param html - HTML content
     * @returns Array of URLs
     */
    private extractLinksFromHtml(html: string): string[] {
        const links: string[] = [];
        const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
        let match;

        while ((match = linkRegex.exec(html)) !== null) {
            links.push(match[1]);
        }

        return links;
    }

    /**
     * Extract links from text content
     * 
     * @param text - Text content
     * @returns Array of URLs
     */
    private extractLinksFromText(text: string): string[] {
        const links: string[] = [];
        const urlRegex = /(https?:\/\/[^\s]+)/gi;
        let match;

        while ((match = urlRegex.exec(text)) !== null) {
            links.push(match[1]);
        }

        return links;
    }
}
