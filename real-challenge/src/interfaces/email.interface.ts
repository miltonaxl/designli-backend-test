/**
 * Email parsing interfaces for Real Challenge
 * Defines type contracts for email-related operations
 */

/**
 * Raw email data interface
 * Represents the raw email data before parsing
 */
export interface RawEmailData {
    content: string;
    source: string;
    sourceType: 'file' | 'url';
    size?: number;
    contentType?: string;
}

/**
 * Parsed email interface
 * Represents the parsed email structure
 */
export interface ParsedEmail {
    subject: string;
    from: string;
    to?: string[];
    date: Date;
    messageId?: string;
    contentType: string;
    text?: string;
    html?: string;
    attachments: EmailAttachment[];
    headers: Record<string, any>;
    size: number;
}

/**
 * Email attachment interface
 * Represents an email attachment
 */
export interface EmailAttachment {
    filename: string;
    contentType: string;
    size: number;
    content: Buffer;
    contentId?: string;
    cid?: string;
    disposition?: string;
    checksum?: string;
}

/**
 * JSON extraction result interface
 * Represents the result of JSON extraction operations
 */
export interface JsonExtractionResult {
    success: boolean;
    jsonData: any;
    source: JsonSource;
    error?: string;
    processingTime: number;
}

/**
 * JSON source interface
 * Describes where JSON data was found
 */
export interface JsonSource {
    type: 'attachment' | 'link' | 'nested_link' | 'embedded';
    filename?: string;
    size?: number;
    url?: string;
    contentType?: string;
    depth?: number;
    metadata?: Record<string, any>;
}

/**
 * Link resolution result interface
 * Represents the result of link resolution operations
 */
export interface LinkResolutionResult {
    success: boolean;
    url: string;
    content?: string;
    contentType?: string;
    depth: number;
    redirects: string[];
    error?: string;
}

/**
 * Web scraping result interface
 * Represents the result of web scraping operations
 */
export interface WebScrapingResult {
    success: boolean;
    content: string;
    contentType: string;
    links: string[];
    jsonLinks: string[];
    error?: string;
    metadata: {
        title?: string;
        description?: string;
        statusCode: number;
        responseTime: number;
    };
}

/**
 * Processing options interface
 * Configuration options for email processing
 */
export interface ProcessingOptions {
    maxDepth: number;
    timeout: number;
    followRedirects: boolean;
    userAgent: string;
    maxFileSize: number;
    allowedExtensions: string[];
    maxJsonSize: number;
}

/**
 * Processing context interface
 * Context information during processing
 */
export interface ProcessingContext {
    startTime: number;
    attempts: number;
    processedUrls: string[];
    errors: string[];
    warnings: string[];
    options: ProcessingOptions;
}
