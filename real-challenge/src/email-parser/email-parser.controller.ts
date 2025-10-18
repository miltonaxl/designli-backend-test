import {
    Controller,
    Post,
    Body,
    HttpCode,
    HttpStatus,
    Logger,
    BadRequestException,
    NotFoundException,
    UnprocessableEntityException,
    UploadedFile,
    UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBody,
    ApiBadRequestResponse,
    ApiNotFoundResponse,
    ApiUnprocessableEntityResponse,
    ApiConsumes
} from '@nestjs/swagger';
import { EmailParserService } from '../services/email-parser.service';
import { ParseEmailDto } from '../dto/parse-email.dto';
import { EmailParseResponseDto, EmailParseErrorDto } from '../dto/email-response.dto';
import { ProcessingOptions } from '../interfaces/email.interface';

/**
 * Email Parser Controller
 * Handles HTTP requests for email parsing operations
 * Provides RESTful API endpoints for the email parsing functionality
 */
@ApiTags('email-parser')
@Controller('parse-email')
export class EmailParserController {
    private readonly logger = new Logger(EmailParserController.name);

    constructor(private readonly emailParserService: EmailParserService) { }

    /**
     * Parse email endpoint
     * Receives email source URL or path and extracts JSON data from multiple sources
     * This is the main endpoint that demonstrates the advanced email parsing functionality
     */
    @Post()
    @UseInterceptors(FileInterceptor('emailFile'))
    @ApiOperation({
        summary: 'Parse email and extract JSON',
        description: 'Parse an email file and extract JSON data from attachments, ' +
            'direct links, or nested links. Supports multiple extraction methods.',
        operationId: 'parseEmail'
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Email parsing request with file upload',
        schema: {
            type: 'object',
            required: ['emailFile'],
            properties: {
                emailFile: {
                    type: 'string',
                    format: 'binary',
                    description: 'Email file (.eml, .msg, .txt)'
                },
                maxDepth: {
                    type: 'number',
                    description: 'Maximum depth for nested link resolution',
                    example: 2,
                    default: 2
                },
                timeout: {
                    type: 'number',
                    description: 'Timeout in milliseconds for HTTP requests',
                    example: 30000,
                    default: 30000
                }
            }
        }
    })
    @ApiResponse({
        status: 200,
        description: 'Email parsed successfully and JSON extracted',
        type: EmailParseResponseDto
    })
    @ApiBadRequestResponse({
        description: 'Invalid input data or validation failed',
        type: EmailParseErrorDto
    })
    @ApiNotFoundResponse({
        description: 'Email file not found or inaccessible',
        type: EmailParseErrorDto
    })
    @ApiUnprocessableEntityResponse({
        description: 'Email could not be processed or no JSON found',
        type: EmailParseErrorDto
    })
    async parseEmail(
        @UploadedFile() file: any,
        @Body('maxDepth') maxDepth?: number,
        @Body('timeout') timeout?: number
    ): Promise<EmailParseResponseDto> {
        try {
            this.logger.log('Received email parsing request', {
                filename: file?.originalname || 'unknown',
                size: file?.size || 0,
                maxDepth: maxDepth || 2,
                timeout: timeout || 30000,
                requestId: Math.random().toString(36).substring(7),
            });

            // Validate required parameters
            if (!file) {
                throw new BadRequestException('emailFile is required');
            }

            // Validate file type
            const allowedExtensions = ['.eml', '.msg', '.txt'];
            const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
            if (!allowedExtensions.includes(fileExtension)) {
                throw new BadRequestException(`Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`);
            }

            // Build processing options
            const options: ProcessingOptions = {
                maxDepth: maxDepth || 2,
                timeout: timeout || 30000,
                followRedirects: true,
                userAgent: 'RealChallenge-EmailParser/1.0',
                maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'),
                allowedExtensions: ['.eml', '.msg', '.txt'],
                maxJsonSize: parseInt(process.env.MAX_JSON_SIZE || '1048576')
            };

            // Process the email from buffer - create temporary file
            const tempFilePath = `./temp-${Date.now()}-${file.originalname}`;
            const fs = require('fs');

            try {
                // Write buffer to temporary file
                fs.writeFileSync(tempFilePath, file.buffer);

                // Process the email using existing method
                const result = await this.emailParserService.parseEmailAndExtractJson(
                    tempFilePath,
                    'file',
                    options
                );

                // Clean up temporary file
                fs.unlinkSync(tempFilePath);

                this.logger.log('Email parsing request completed successfully', {
                    filename: file.originalname,
                    extractionMethod: result.data.processingInfo.extractionMethod,
                    processingTime: result.data.processingInfo.processingTime,
                });

                return result;

            } catch (error) {
                // Clean up temporary file on error
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                throw error;
            }

        } catch (error) {
            this.logger.error('Error processing email parsing request', {
                error: error.message,
                filename: file?.originalname || 'unknown',
                stack: error.stack,
            });

            // Handle different types of errors
            if (error instanceof BadRequestException) {
                throw new BadRequestException({
                    success: false,
                    error: 'Invalid input',
                    message: error.message,
                    timestamp: new Date().toISOString(),
                });
            }

            if (error instanceof NotFoundException) {
                throw new NotFoundException({
                    success: false,
                    error: 'Email not found',
                    message: error.message,
                    timestamp: new Date().toISOString(),
                });
            }

            if (error.message.includes('No valid JSON')) {
                throw new UnprocessableEntityException({
                    success: false,
                    error: 'No JSON found',
                    message: error.message,
                    timestamp: new Date().toISOString(),
                });
            }

            // Handle unexpected errors
            throw new BadRequestException({
                success: false,
                error: 'Processing error',
                message: 'An unexpected error occurred during email processing',
                timestamp: new Date().toISOString(),
            });
        }
    }


}
