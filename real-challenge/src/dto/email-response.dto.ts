import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * JSON Source information DTO
 * Describes where the JSON data was found
 */
export class JsonSourceDto {
    @ApiProperty({
        description: 'Type of source where JSON was found',
        example: 'attachment',
        enum: ['attachment', 'link', 'nested_link', 'embedded']
    })
    type: 'attachment' | 'link' | 'nested_link' | 'embedded';

    @ApiPropertyOptional({
        description: 'Filename of the JSON source',
        example: 'data.json'
    })
    filename?: string;

    @ApiPropertyOptional({
        description: 'Size of the JSON source in bytes',
        example: 1024
    })
    size?: number;

    @ApiPropertyOptional({
        description: 'URL where JSON was found (for link sources)',
        example: 'https://example.com/data.json'
    })
    url?: string;

    @ApiPropertyOptional({
        description: 'Content type of the JSON source',
        example: 'application/json'
    })
    contentType?: string;

    @ApiPropertyOptional({
        description: 'Depth level for nested link resolution',
        example: 2
    })
    depth?: number;
}

/**
 * Email information DTO
 * Contains metadata about the parsed email
 */
export class EmailInfoDto {
    @ApiProperty({
        description: 'Email subject',
        example: 'Email with JSON attachment'
    })
    subject: string;

    @ApiProperty({
        description: 'Email sender address',
        example: 'sender@example.com'
    })
    from: string;

    @ApiPropertyOptional({
        description: 'Email recipient addresses',
        example: ['recipient@example.com']
    })
    to?: string[];

    @ApiProperty({
        description: 'Email date',
        example: '2023-12-01T10:30:00Z'
    })
    date: string;

    @ApiProperty({
        description: 'Number of attachments in the email',
        example: 1
    })
    attachmentsCount: number;

    @ApiPropertyOptional({
        description: 'Email message ID',
        example: '<message-id@example.com>'
    })
    messageId?: string;

    @ApiPropertyOptional({
        description: 'Email content type',
        example: 'text/html'
    })
    contentType?: string;

    @ApiPropertyOptional({
        description: 'Email size in bytes',
        example: 2048
    })
    size?: number;
}

/**
 * Processing information DTO
 * Contains details about the processing operation
 */
export class ProcessingInfoDto {
    @ApiProperty({
        description: 'Timestamp when processing was completed',
        example: '2023-12-01T10:30:00Z'
    })
    parsedAt: string;

    @ApiProperty({
        description: 'Processing time in milliseconds',
        example: 150
    })
    processingTime: number;

    @ApiProperty({
        description: 'Method used to extract JSON',
        example: 'attachment'
    })
    extractionMethod: string;

    @ApiPropertyOptional({
        description: 'Number of attempts made to extract JSON',
        example: 1
    })
    attempts?: number;

    @ApiPropertyOptional({
        description: 'Additional processing notes',
        example: 'Successfully extracted JSON from email attachment'
    })
    notes?: string;

    @ApiPropertyOptional({
        description: 'URLs that were processed during extraction',
        example: ['https://example.com/data.json']
    })
    processedUrls?: string[];
}

/**
 * Successful email parsing response DTO
 */
export class EmailParseResponseDto {
    @ApiProperty({
        description: 'Indicates if the operation was successful',
        example: true
    })
    success: boolean;

    @ApiProperty({
        description: 'The extracted JSON data',
        type: 'object',
        example: {
            id: 1,
            name: 'Sample Data',
            timestamp: '2023-12-01T10:30:00Z'
        }
    })
    data: {
        jsonData: any;
        source: JsonSourceDto;
        emailInfo: EmailInfoDto;
        processingInfo: ProcessingInfoDto;
    };

    @ApiProperty({
        description: 'Success message',
        example: 'Email parsed successfully and JSON extracted'
    })
    message: string;

    @ApiPropertyOptional({
        description: 'Response timestamp',
        example: '2023-12-01T10:30:00Z'
    })
    timestamp?: string;
}

/**
 * Error response DTO for failed operations
 */
export class EmailParseErrorDto {
    @ApiProperty({
        description: 'Indicates if the operation was successful',
        example: false
    })
    success: boolean;

    @ApiProperty({
        description: 'Error type',
        example: 'Email not found'
    })
    error: string;

    @ApiProperty({
        description: 'Error message',
        example: 'The specified email file could not be found or accessed'
    })
    message: string;

    @ApiPropertyOptional({
        description: 'Detailed error information',
        example: [
            {
                field: 'emailSource',
                message: 'File does not exist'
            }
        ]
    })
    details?: Array<{
        field: string;
        message: string;
    }>;

    @ApiPropertyOptional({
        description: 'Error timestamp',
        example: '2023-12-01T10:30:00Z'
    })
    timestamp?: string;

    @ApiPropertyOptional({
        description: 'Processing information for debugging',
        type: 'object'
    })
    processingInfo?: {
        parsedAt: string;
        processingTime: number;
        attempts: number;
        errors: string[];
    };
}
