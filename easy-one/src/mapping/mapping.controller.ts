import {
    Controller,
    Post,
    Body,
    HttpCode,
    HttpStatus,
    Logger,
    BadRequestException,
    InternalServerErrorException
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBody,
    ApiBadRequestResponse,
    ApiInternalServerErrorResponse
} from '@nestjs/swagger';
import { MappingService } from './mapping.service';
import { MappingInputDto } from '../dto/input.dto';
import { MappingResponseDto, ErrorResponseDto } from '../dto/output.dto';

/**
 * Mapping Controller
 * Handles HTTP requests for JSON mapping operations
 * Provides RESTful API endpoints for the mapping functionality
 */
@ApiTags('mapping')
@Controller('map')
export class MappingController {
    private readonly logger = new Logger(MappingController.name);

    constructor(private readonly mappingService: MappingService) { }

    /**
     * Map JSON endpoint
     * Receives input JSON and returns the mapped structure
     * This is the main endpoint that demonstrates the JSON mapping functionality
     */
    @Post()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Map AWS SES JSON to structured format',
        description: 'Converts AWS SES input JSON to a mapped structure using field transformations. ' +
            'Demonstrates JSON to class mapping with the mapper library for AWS SES data.',
        operationId: 'mapJson'
    })
    @ApiBody({
        type: MappingInputDto,
        description: 'AWS SES input JSON data to be mapped',
        examples: {
            example1: {
                summary: 'AWS SES mapping example',
                description: 'Example of mapping AWS SES data to simplified structure',
                value: {
                    "Records": [
                        {
                            "eventVersion": "1.0",
                            "ses": {
                                "receipt": {
                                    "timestamp": "2015-09-11T20:32:33.936Z",
                                    "processingTimeMillis": "222",
                                    "recipients": ["recipient@example.com"],
                                    "spamVerdict": { "status": "PASS" },
                                    "virusVerdict": { "status": "PASS" },
                                    "spfVerdict": { "status": "PASS" },
                                    "dkimVerdict": { "status": "PASS" },
                                    "dmarcVerdict": { "status": "PASS" },
                                    "dmarcPolicy": "reject",
                                    "action": {
                                        "type": "SNS",
                                        "topicArn": "arn:aws:sns:us-east-1:012345678912:example-topic"
                                    }
                                },
                                "mail": {
                                    "timestamp": "2015-09-11T20:32:33.936Z",
                                    "source": "61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com",
                                    "messageId": "d6iitobk75ur44p8kdnnp7g2n800",
                                    "destination": ["recipient@example.com"],
                                    "headersTruncated": "false",
                                    "headers": [],
                                    "commonHeaders": {
                                        "returnPath": "0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com",
                                        "from": ["sender@example.com"],
                                        "date": "Fri, 11 Sep 2015 20:32:32 +0000",
                                        "to": ["recipient@example.com"],
                                        "cc": [],
                                        "messageId": "<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>",
                                        "subject": "Example subject"
                                    }
                                }
                            },
                            "eventSource": "aws:ses"
                        }
                    ]
                }
            }
        }
    })
    @ApiResponse({
        status: 200,
        description: 'JSON mapped successfully',
        type: MappingResponseDto
    })
    @ApiBadRequestResponse({
        description: 'Invalid input data or validation failed',
        type: ErrorResponseDto
    })
    @ApiInternalServerErrorResponse({
        description: 'Internal server error during mapping',
        type: ErrorResponseDto
    })
    async mapJson(@Body() input: MappingInputDto): Promise<MappingResponseDto> {
        try {
            this.logger.log('Received mapping request', {
                requestId: Math.random().toString(36).substring(7),
            });

            // Validate business rules
            this.mappingService.validateBusinessRules(input);

            // Process the mapping
            const result = await this.mappingService.processMapping(input);

            this.logger.log('Mapping request completed successfully', {
                responseTime: Date.now(),
            });

            return result;
        } catch (error) {
            this.logger.error('Error processing mapping request', {
                error: error.message,
                stack: error.stack,
            });

            // Handle different types of errors
            if (error.message.includes('Invalid input') ||
                error.message.includes('Invalid email') ||
                error.message.includes('Age must be') ||
                error.message.includes('Invalid timestamp')) {
                throw new BadRequestException({
                    success: false,
                    error: 'Validation failed',
                    message: error.message,
                    timestamp: new Date().toISOString(),
                });
            }

            // Handle unexpected errors
            throw new InternalServerErrorException({
                success: false,
                error: 'Internal server error',
                message: 'An unexpected error occurred during mapping',
                timestamp: new Date().toISOString(),
            });
        }
    }
}
