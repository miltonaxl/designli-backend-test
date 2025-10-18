/**
 * Parsed data interfaces for Real Challenge
 * Defines type contracts for parsed data structures
 */

/**
 * Complete parsing result interface
 * Represents the complete result of email parsing and JSON extraction
 */
export interface CompleteParsingResult {
    success: boolean;
    jsonData: any;
    source: JsonSource;
    emailInfo: EmailInfo;
    processingInfo: ProcessingInfo;
    error?: string;
}

/**
 * JSON source interface (re-exported for convenience)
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
 * Email information interface
 * Contains metadata about the parsed email
 */
export interface EmailInfo {
    subject: string;
    from: string;
    to?: string[];
    date: string;
    attachmentsCount: number;
    messageId?: string;
    contentType?: string;
    size?: number;
}

/**
 * Processing information interface
 * Contains details about the processing operation
 */
export interface ProcessingInfo {
    parsedAt: string;
    processingTime: number;
    extractionMethod: string;
    attempts?: number;
    notes?: string;
    processedUrls?: string[];
}

/**
 * Validation result interface
 * Represents the result of data validation
 */
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    data?: any;
}

/**
 * Extraction attempt interface
 * Represents an individual extraction attempt
 */
export interface ExtractionAttempt {
    method: string;
    source: string;
    success: boolean;
    data?: any;
    error?: string;
    processingTime: number;
    metadata?: Record<string, any>;
}

/**
 * Batch processing result interface
 * Represents the result of processing multiple emails
 */
export interface BatchProcessingResult {
    totalEmails: number;
    successfulExtractions: number;
    failedExtractions: number;
    results: CompleteParsingResult[];
    processingTime: number;
    errors: string[];
}

/**
 * Statistics interface
 * Contains processing statistics and metrics
 */
export interface ProcessingStatistics {
    totalProcessed: number;
    successfulExtractions: number;
    failedExtractions: number;
    averageProcessingTime: number;
    extractionMethods: Record<string, number>;
    sourceTypes: Record<string, number>;
    errorTypes: Record<string, number>;
    lastProcessed: string;
}

/**
 * Configuration interface
 * Application configuration structure
 */
export interface AppConfiguration {
    maxFileSize: number;
    allowedExtensions: string[];
    maxJsonSize: number;
    requestTimeout: number;
    maxRedirects: number;
    userAgent: string;
    maxDepth: number;
    followRedirects: boolean;
}
