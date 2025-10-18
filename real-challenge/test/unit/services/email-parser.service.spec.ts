import { Test, TestingModule } from '@nestjs/testing';
import { EmailParserService } from '../../../src/services/email-parser.service';
import { FileHandlerService } from '../../../src/services/file-handler.service';
import { JsonExtractorService } from '../../../src/services/json-extractor.service';
import { WebScraperService } from '../../../src/services/web-scraper.service';

describe('EmailParserService', () => {
    let service: EmailParserService;
    let fileHandlerService: jest.Mocked<FileHandlerService>;
    let jsonExtractorService: jest.Mocked<JsonExtractorService>;
    let webScraperService: jest.Mocked<WebScraperService>;

    const mockFileHandlerService = {
        loadEmailFromFile: jest.fn(),
        loadEmailFromUrl: jest.fn(),
        validateFilePath: jest.fn(),
    };

    const mockJsonExtractorService = {
        extractFromAttachments: jest.fn(),
        extractFromEmailBody: jest.fn(),
        extractFromLinks: jest.fn(),
    };

    const mockWebScraperService = {
        scrapePage: jest.fn(),
        isUrlAccessible: jest.fn(),
        getContentType: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EmailParserService,
                {
                    provide: FileHandlerService,
                    useValue: mockFileHandlerService,
                },
                {
                    provide: JsonExtractorService,
                    useValue: mockJsonExtractorService,
                },
                {
                    provide: WebScraperService,
                    useValue: mockWebScraperService,
                },
            ],
        }).compile();

        service = module.get<EmailParserService>(EmailParserService);
        fileHandlerService = module.get(FileHandlerService);
        jsonExtractorService = module.get(JsonExtractorService);
        webScraperService = module.get(WebScraperService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should have required dependencies', () => {
        expect(fileHandlerService).toBeDefined();
        expect(jsonExtractorService).toBeDefined();
        expect(webScraperService).toBeDefined();
    });

    it('should have parseEmailAndExtractJson method', () => {
        expect(typeof service.parseEmailAndExtractJson).toBe('function');
    });

    it('should handle file source type', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'test.eml',
            sourceType: 'file' as const
        };

        const mockJsonResult = {
            success: true,
            data: { test: 'data' },
            source: { type: 'attachment', filename: 'test.json' }
        };

        fileHandlerService.loadEmailFromFile.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromAttachments.mockResolvedValue(mockJsonResult);

        const result = await service.parseEmailAndExtractJson('test.eml', 'file', mockOptions);

        expect(result).toBeDefined();
        expect(fileHandlerService.loadEmailFromFile).toHaveBeenCalledWith('test.eml');
    });

    it('should handle url source type', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'http://example.com/test.eml',
            sourceType: 'url' as const
        };

        const mockJsonResult = {
            success: true,
            data: { test: 'data' },
            source: { type: 'direct_link', url: 'http://example.com' }
        };

        fileHandlerService.loadEmailFromUrl.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromEmailBody.mockResolvedValue(mockJsonResult);

        const result = await service.parseEmailAndExtractJson('http://example.com/test.eml', 'url', mockOptions);

        expect(result).toBeDefined();
        expect(fileHandlerService.loadEmailFromUrl).toHaveBeenCalledWith('http://example.com/test.eml');
    });

    it('should handle file not found error', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        fileHandlerService.loadEmailFromFile.mockRejectedValue(new Error('File not found'));

        await expect(service.parseEmailAndExtractJson('nonexistent.eml', 'file', mockOptions))
            .rejects.toThrow();
    });

    it('should handle no JSON found error', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'test.eml',
            sourceType: 'file' as const
        };

        const mockJsonResult = {
            success: false,
            error: 'No JSON found'
        };

        fileHandlerService.loadEmailFromFile.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromAttachments.mockResolvedValue(mockJsonResult);
        mockJsonExtractorService.extractFromEmailBody.mockResolvedValue(mockJsonResult);
        mockJsonExtractorService.extractFromLinks.mockResolvedValue(mockJsonResult);

        await expect(service.parseEmailAndExtractJson('test.eml', 'file', mockOptions))
            .rejects.toThrow();
    });

    it('should handle successful JSON extraction from attachment', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'test.eml',
            sourceType: 'file' as const
        };

        const mockJsonResult = {
            success: true,
            data: { test: 'data' },
            source: { type: 'attachment', filename: 'test.json' }
        };

        fileHandlerService.loadEmailFromFile.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromAttachments.mockResolvedValue(mockJsonResult);

        const result = await service.parseEmailAndExtractJson('test.eml', 'file', mockOptions);

        expect(result.success).toBe(true);
    });

    it('should handle successful JSON extraction from email body', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'test.eml',
            sourceType: 'file' as const
        };

        const mockJsonResult = {
            success: true,
            data: { test: 'data' },
            source: { type: 'direct_link', url: 'http://example.com' }
        };

        fileHandlerService.loadEmailFromFile.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromAttachments.mockResolvedValue({ success: false });
        mockJsonExtractorService.extractFromEmailBody.mockResolvedValue(mockJsonResult);

        const result = await service.parseEmailAndExtractJson('test.eml', 'file', mockOptions);

        expect(result.success).toBe(true);
    });

    it('should handle successful JSON extraction from links', async () => {
        const mockOptions = {
            maxDepth: 2,
            timeout: 30000,
            followRedirects: true,
            userAgent: 'test-agent',
            maxFileSize: 10485760,
            allowedExtensions: ['.eml', '.msg', '.txt'],
            maxJsonSize: 1048576
        };

        const mockEmailData = {
            content: 'test email content',
            contentType: 'message/rfc822',
            size: 1000,
            source: 'test.eml',
            sourceType: 'file' as const
        };

        const mockJsonResult = {
            success: true,
            data: { test: 'data' },
            source: { type: 'nested_link', url: 'http://example.com' }
        };

        fileHandlerService.loadEmailFromFile.mockResolvedValue(mockEmailData);
        mockJsonExtractorService.extractFromAttachments.mockResolvedValue({ success: false });
        mockJsonExtractorService.extractFromEmailBody.mockResolvedValue({ success: false });
        mockJsonExtractorService.extractFromLinks.mockResolvedValue(mockJsonResult);

        const result = await service.parseEmailAndExtractJson('test.eml', 'file', mockOptions);

        expect(result.success).toBe(true);
    });
});