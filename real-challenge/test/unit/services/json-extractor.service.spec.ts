import { Test, TestingModule } from '@nestjs/testing';
import { JsonExtractorService } from '../../../src/services/json-extractor.service';
import { WebScraperService } from '../../../src/services/web-scraper.service';

describe('JsonExtractorService', () => {
  let service: JsonExtractorService;
  let webScraperService: jest.Mocked<WebScraperService>;

  const mockWebScraperService = {
    extractAllLinks: jest.fn(),
    extractMetadata: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JsonExtractorService,
        {
          provide: WebScraperService,
          useValue: mockWebScraperService,
        },
      ],
    }).compile();

    service = module.get<JsonExtractorService>(JsonExtractorService);
    webScraperService = module.get(WebScraperService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Service instantiation', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have required dependencies', () => {
      expect(webScraperService).toBeDefined();
    });
  });

  describe('extractFromAttachments', () => {
    it('should handle empty attachments array', async () => {
      const result = await service.extractFromAttachments([]);

      expect(result.success).toBe(false);
      expect(result.jsonData).toBeNull();
      expect(result.error).toContain('No valid JSON found in attachments');
    });
  });
});