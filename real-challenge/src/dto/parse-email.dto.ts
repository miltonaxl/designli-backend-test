import { IsEnum, IsNotEmpty, IsString, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Enum for email source types
 * Defines the different ways an email can be provided
 */
export enum EmailSourceType {
    FILE = 'file',
    URL = 'url'
}

/**
 * DTO for email parsing requests
 * Defines the structure for incoming email parsing requests
 */
export class ParseEmailDto {
    @ApiProperty({
        description: 'Email source - either file path or URL',
        example: '/path/to/email.eml or https://example.com/email.eml',
        type: 'string'
    })
    @IsString()
    @IsNotEmpty()
    emailSource: string;

    @ApiProperty({
        description: 'Type of email source',
        enum: EmailSourceType,
        example: EmailSourceType.FILE
    })
    @IsEnum(EmailSourceType)
    sourceType: EmailSourceType;

    @ApiPropertyOptional({
        description: 'Maximum depth for nested link resolution',
        example: 3,
        default: 2
    })
    @IsOptional()
    maxDepth?: number = 2;

    @ApiPropertyOptional({
        description: 'Timeout for web requests in milliseconds',
        example: 30000,
        default: 30000
    })
    @IsOptional()
    timeout?: number = 30000;

    @ApiPropertyOptional({
        description: 'Whether to follow redirects when scraping links',
        example: true,
        default: true
    })
    @IsOptional()
    followRedirects?: boolean = true;

    @ApiPropertyOptional({
        description: 'User agent string for web requests',
        example: 'RealChallenge-EmailParser/1.0',
        default: 'RealChallenge-EmailParser/1.0'
    })
    @IsOptional()
    @IsString()
    userAgent?: string = 'RealChallenge-EmailParser/1.0';
}
