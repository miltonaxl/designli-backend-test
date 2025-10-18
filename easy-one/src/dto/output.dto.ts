import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MappedEntity } from '../entities/mapped.entity';

/**
 * Mapped Data DTO for the main output structure
 * This represents the transformed/mapped data from AWS SES
 */
export class MappedDataDto {
    @ApiProperty({
        description: 'Spam verdict as boolean (PASS = true)',
        example: true
    })
    spam: boolean;

    @ApiProperty({
        description: 'Virus verdict as boolean (PASS = true)',
        example: true
    })
    virus: boolean;

    @ApiProperty({
        description: 'DNS verdicts as boolean (all PASS = true)',
        example: true
    })
    dns: boolean;

    @ApiProperty({
        description: 'Month from mail timestamp as text',
        example: 'september'
    })
    mes: string;

    @ApiProperty({
        description: 'Delayed flag as boolean (> 1000ms = true)',
        example: false
    })
    retrasado: boolean;

    @ApiProperty({
        description: 'Sender email without domain',
        example: '61967230-7A45-4A9D-BEC9-87CBCF2211C9'
    })
    emisor: string;

    @ApiProperty({
        description: 'Recipient emails without domain',
        example: ['recipient']
    })
    receptor: string[];
}

/**
 * API Response DTO for successful mapping operations
 */
export class MappingResponseDto {
    @ApiProperty({
        description: 'Indicates if the operation was successful',
        example: true
    })
    success: boolean;

    @ApiProperty({
        description: 'The mapped data',
        type: MappedDataDto
    })
    data: MappedEntity;

    @ApiProperty({
        description: 'Success message',
        example: 'JSON mapped successfully'
    })
    message: string;

    @ApiPropertyOptional({
        description: 'Processing timestamp',
        example: '2023-12-01T10:30:00Z'
    })
    timestamp?: string;
}

/**
 * Error Response DTO for failed operations
 */
export class ErrorResponseDto {
    @ApiProperty({
        description: 'Indicates if the operation was successful',
        example: false
    })
    success: boolean;

    @ApiProperty({
        description: 'Error type',
        example: 'Validation failed'
    })
    error: string;

    @ApiProperty({
        description: 'Error message',
        example: 'Invalid input data'
    })
    message: string;

    @ApiPropertyOptional({
        description: 'Detailed error information',
        example: [
            {
                field: 'user.email',
                message: 'Invalid email format'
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
}
