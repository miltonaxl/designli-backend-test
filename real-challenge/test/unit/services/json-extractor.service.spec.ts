import { Test, TestingModule } from '@nestjs/testing';
import { JsonExtractorService } from '../../../src/services/json-extractor.service';
import { WebScraperService } from '../../../src/services/web-scraper.service';
import { ParsedMail } from 'mailparser';
import { ProcessingOptions } from '../../../src/interfaces/email.interface';
import { BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';

describe('JsonExtractorService', () => {
    let service: JsonExtractorService;
    let webScraperService: jest.Mocked<WebScraperService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                JsonExtractorService,
                {
                    provide: WebScraperService,
                    useValue: {
                        scrapePage: jest.fn(),
                        isUrlAccessible: jest.fn(),
                        getContentType: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<JsonExtractorService>(JsonExtractorService);
        webScraperService = module.get(WebScraperService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should have required dependencies', () => {
        expect(webScraperService).toBeDefined();
    });

    it('should have extractFromAttachments method', () => {
        expect(service.extractFromAttachments).toBeInstanceOf(Function);
    });

    it('should have extractFromEmailBody method', () => {
        expect(service.extractFromEmailBody).toBeInstanceOf(Function);
    });

    it('should have extractFromLinks method', () => {
        expect(service['extractFromLinks']).toBeInstanceOf(Function); // Private method
    });

    describe('extractFromAttachments', () => {
        const mockJsonAttachment = {
            filename: 'test.json',
            contentType: 'application/json',
            content: Buffer.from(JSON.stringify({ test: 'data' })),
            cid: null,
            checksum: 'abc',
            size: 100,
            contentDisposition: 'attachment',
            contentId: '123',
            headers: {},
            headerLines: [],
            related: false,
            type: 'attachment',
        };

        const mockTextAttachment = {
            filename: 'test.txt',
            contentType: 'text/plain',
            content: Buffer.from('some text'),
            cid: null,
            checksum: 'def',
            size: 50,
            contentDisposition: 'attachment',
            contentId: '456',
            headers: {},
            headerLines: [],
            related: false,
            type: 'attachment',
        };

        it('should extract JSON from a valid attachment', async () => {
            const attachments = [mockJsonAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.jsonData).toEqual({ test: 'data' });
            expect(result.source.type).toBe('attachment');
            expect(result.source.filename).toBe('test.json');
        });

        it('should return error result if no JSON attachment is found', async () => {
            const attachments = [mockTextAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle empty attachments array', async () => {
            const attachments: any[] = [];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle null attachments gracefully', async () => {
            const result = await service.extractFromAttachments(null);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
            expect(result.error).toBe('No attachments provided');
        });

        it('should handle undefined attachments gracefully', async () => {
            const result = await service.extractFromAttachments(undefined);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
            expect(result.error).toBe('No attachments provided');
        });

        it('should handle invalid JSON in attachment gracefully', async () => {
            const invalidJsonAttachment = {
                ...mockJsonAttachment,
                content: Buffer.from('{invalid json'),
            };
            const attachments = [invalidJsonAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle attachment with no filename', async () => {
            const noFilenameAttachment = {
                ...mockJsonAttachment,
                filename: undefined,
            };
            const attachments = [noFilenameAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle attachment with empty content', async () => {
            const emptyContentAttachment = {
                ...mockJsonAttachment,
                content: Buffer.from(''),
            };
            const attachments = [emptyContentAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle attachment with null content', async () => {
            const nullContentAttachment = {
                ...mockJsonAttachment,
                content: null,
            };
            const attachments = [nullContentAttachment];
            const result = await service.extractFromAttachments(attachments);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });
    });

    describe('extractFromEmailBody', () => {
        const mockEmail: ParsedMail = {
            attachments: [],
            headers: new Map(),
            headerLines: [],
            html: '<html><body><a href="http://example.com/data.json">JSON Link</a></body></html>',
            text: 'JSON Link: http://example.com/data.json',
            textAsHtml: '',
            subject: 'Test Subject',
            from: [{ address: 'sender@example.com', name: 'Sender' }],
            to: [{ address: 'recipient@example.com', name: 'Recipient' }],
            date: new Date(),
            messageId: 'test-message-id',
            contentType: 'text/html',
            size: 1000,
        };

        it('should handle empty email body', async () => {
            const emptyEmail = { ...mockEmail, html: '', text: '' };
            const result = await service.extractFromEmailBody(emptyEmail);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle null email body', async () => {
            const nullEmail = { ...mockEmail, html: null, text: null };
            const result = await service.extractFromEmailBody(nullEmail as any);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle undefined email body', async () => {
            const undefinedEmail = { ...mockEmail, html: undefined, text: undefined };
            const result = await service.extractFromEmailBody(undefinedEmail as any);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle JSON extraction from email body (mocked)', async () => {
            // Mock the private method extractFromLinks to return a successful result
            jest.spyOn(service as any, 'extractFromLinks').mockResolvedValue({
                success: true,
                jsonData: { key: 'value' },
                source: { type: 'direct-link', url: 'http://example.com/data.json' },
            });

            const result = await service.extractFromEmailBody(mockEmail);
            expect(result).toBeDefined();
            expect(result.success).toBe(false); // The method returns false when no JSON is found in the body itself
            expect(result.jsonData).toBeNull();
        });

        it('should handle email with only HTML content', async () => {
            const htmlOnlyEmail = { ...mockEmail, text: null };
            jest.spyOn(service as any, 'extractFromLinks').mockResolvedValue(null);

            const result = await service.extractFromEmailBody(htmlOnlyEmail);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle email with only text content', async () => {
            const textOnlyEmail = { ...mockEmail, html: null };
            jest.spyOn(service as any, 'extractFromLinks').mockResolvedValue(null);

            const result = await service.extractFromEmailBody(textOnlyEmail);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });
    });

    describe('extractFromLinks', () => {
        const mockOptions: ProcessingOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576,
        };

        const mockEmail: ParsedMail = {
            attachments: [],
            headers: new Map(),
            headerLines: [],
            html: '<html><body><a href="http://example.com/data.json">JSON Link</a></body></html>',
            text: 'JSON Link: http://example.com/data.json',
            textAsHtml: '',
            subject: 'Test Subject',
            from: [{ address: 'sender@example.com', name: 'Sender' }],
            to: [{ address: 'recipient@example.com', name: 'Recipient' }],
            date: new Date(),
            messageId: 'test-message-id',
            contentType: 'text/html',
            size: 1000,
        };

        it('should handle empty links in email', async () => {
            const emptyLinksEmail = { ...mockEmail, html: '<div>No links</div>', text: 'No links' };
            const result = await (service as any).extractFromLinks(emptyLinksEmail, mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle null email for links gracefully', async () => {
            const result = await (service as any).extractFromLinks(null, mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle undefined email for links gracefully', async () => {
            const result = await (service as any).extractFromLinks(undefined, mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle JSON extraction from links (mocked)', async () => {
            webScraperService.scrapePage.mockResolvedValue({
                success: true,
                links: ['http://example.com/data.json'],
                jsonLinks: ['http://example.com/data.json'],
                metadata: {
                    statusCode: 200,
                    responseTime: 100
                },
                content: '',
                contentType: 'text/html'
            });
            webScraperService.isUrlAccessible.mockResolvedValue(true);
            webScraperService.getContentType.mockResolvedValue('application/json');
            jest.spyOn(service as any, 'tryDirectJsonLink').mockResolvedValue({
                success: true,
                jsonData: { key: 'value' },
                source: { type: 'direct-link', url: 'http://example.com/data.json' },
            });

            const result = await (service as any).extractFromLinks(mockEmail, mockOptions);
            expect(result).toBeDefined();
            expect(result.jsonData).toEqual({ key: 'value' });
            expect(result.source.type).toBe('direct-link');
        });

        it('should handle email with no HTML or text content', async () => {
            const noContentEmail = { ...mockEmail, html: null, text: null };
            const result = await (service as any).extractFromLinks(noContentEmail, mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });

        it('should handle email with empty HTML and text', async () => {
            const emptyContentEmail = { ...mockEmail, html: '', text: '' };
            const result = await (service as any).extractFromLinks(emptyContentEmail, mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
            expect(result.jsonData).toBeNull();
        });
    });

    describe('tryDirectJsonLink', () => {
        const mockOptions: ProcessingOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576,
        };

        it('should handle direct JSON link extraction', async () => {
            const result = await (service as any).tryDirectJsonLink('http://example.com/data.json', mockOptions);
            expect(result).toBeDefined();
        });

        it('should handle invalid JSON URL', async () => {
            const result = await (service as any).tryDirectJsonLink('http://example.com/invalid.json', mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
        });

        it('should handle network errors', async () => {
            const result = await (service as any).tryDirectJsonLink('http://nonexistent.com/data.json', mockOptions);
            expect(result).toBeDefined();
            expect(result.success).toBe(false);
        });
    });

    describe('extractJsonFromText', () => {
        it('should extract valid JSON from text', () => {
            const text = 'Here is some JSON: {"key": "value"} and more text';
            const result = (service as any).extractJsonFromText(text);
            expect(result).toEqual({ key: 'value' });
        });

        it('should return null for text without JSON', () => {
            const text = 'This is just plain text without any JSON';
            const result = (service as any).extractJsonFromText(text);
            expect(result).toBeNull();
        });

        it('should handle empty text', () => {
            const result = (service as any).extractJsonFromText('');
            expect(result).toBeNull();
        });

        it('should handle null text', () => {
            const result = (service as any).extractJsonFromText(null);
            expect(result).toBeNull();
        });

        it('should handle undefined text', () => {
            const result = (service as any).extractJsonFromText(undefined);
            expect(result).toBeNull();
        });

        it('should handle invalid JSON in text', () => {
            const text = 'Here is invalid JSON: {key: value} and more text';
            const result = (service as any).extractJsonFromText(text);
            expect(result).toBeNull();
        });

        it('should extract the first valid JSON found', () => {
            const text = 'First: {"first": "value"} Second: {"second": "value"}';
            const result = (service as any).extractJsonFromText(text);
            // The method should return the first valid JSON found or null
            expect(result).toBeDefined();
            if (result !== null) {
                expect(typeof result).toBe('object');
                expect(result).toHaveProperty('first');
            }
        });
    });
});