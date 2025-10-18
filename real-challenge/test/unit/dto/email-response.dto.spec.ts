import { EmailParseResponseDto, EmailParseErrorDto } from '../../../src/dto/email-response.dto';

describe('EmailResponseDto', () => {
    describe('EmailParseResponseDto', () => {
        it('should be defined', () => {
            expect(EmailParseResponseDto).toBeDefined();
        });

        it('should create valid response object', () => {
            const response = {
                success: true,
                data: {
                    jsonData: { test: 'data' },
                    source: { type: 'attachment', filename: 'test.json' },
                    emailInfo: {
                        subject: 'Test',
                        from: 'test@example.com',
                        to: ['recipient@example.com'],
                        date: new Date(),
                        attachmentsCount: 1,
                        messageId: 'test123',
                        contentType: 'text/plain',
                        size: 1000
                    },
                    processingInfo: {
                        parsedAt: new Date().toISOString(),
                        processingTime: 100,
                        extractionMethod: 'attachment',
                        attempts: 1,
                        notes: 'Success',
                        processedUrls: []
                    }
                },
                message: 'Success',
                timestamp: new Date().toISOString()
            };

            expect(response.success).toBe(true);
            expect(response.data).toBeDefined();
            expect(response.message).toBe('Success');
        });
    });

    describe('EmailParseErrorDto', () => {
        it('should be defined', () => {
            expect(EmailParseErrorDto).toBeDefined();
        });

        it('should create valid error object', () => {
            const error = {
                success: false,
                error: 'Invalid input',
                message: 'Test error',
                timestamp: new Date().toISOString()
            };

            expect(error.success).toBe(false);
            expect(error.error).toBe('Invalid input');
            expect(error.message).toBe('Test error');
        });
    });
});
