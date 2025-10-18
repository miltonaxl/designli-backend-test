import { Test, TestingModule } from '@nestjs/testing';
import { EmailParserController } from '../../../src/email-parser/email-parser.controller';
import { EmailParserService } from '../../../src/services/email-parser.service';
import { BadRequestException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';

describe('EmailParserController', () => {
  let controller: EmailParserController;
  let emailParserService: jest.Mocked<EmailParserService>;

  const mockEmailParserService = {
    parseEmailAndExtractJson: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmailParserController],
      providers: [
        {
          provide: EmailParserService,
          useValue: mockEmailParserService,
        },
      ],
    }).compile();

    controller = module.get<EmailParserController>(EmailParserController);
    emailParserService = module.get(EmailParserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Controller instantiation', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have required dependencies', () => {
      expect(emailParserService).toBeDefined();
    });
  });

  describe('parseEmail', () => {
    const mockFile = {
      originalname: 'test.eml',
      buffer: Buffer.from('test content'),
      size: 100,
      mimetype: 'message/rfc822',
    };

    const mockSuccessResponse = {
      success: true,
      data: {
        jsonData: { id: 1, name: 'Test' },
        source: { type: 'attachment', filename: 'test.json' },
        emailInfo: {
          subject: 'Test Email',
          from: 'test@example.com',
          to: ['recipient@example.com'],
          date: new Date(),
          attachmentsCount: 1,
          messageId: 'test123',
          contentType: 'text/plain',
          size: 1000,
        },
        processingInfo: {
          parsedAt: new Date().toISOString(),
          processingTime: 100,
          extractionMethod: 'attachment',
          attempts: 1,
          notes: 'Successfully extracted JSON',
          processedUrls: [],
        },
      },
      message: 'Email parsed successfully and JSON extracted',
      timestamp: new Date().toISOString(),
    };

    it('should throw BadRequestException when file is missing', async () => {
      await expect(controller.parseEmail(null, 2, 30000))
        .rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when file type is invalid', async () => {
      const invalidFile = {
        ...mockFile,
        originalname: 'test.pdf',
      };

      await expect(controller.parseEmail(invalidFile, 2, 30000))
        .rejects.toThrow(BadRequestException);
    });

    it('should process email successfully with valid file', async () => {
      mockEmailParserService.parseEmailAndExtractJson.mockResolvedValue(mockSuccessResponse);

      const result = await controller.parseEmail(mockFile, 2, 30000);

      expect(result).toEqual(mockSuccessResponse);
      expect(mockEmailParserService.parseEmailAndExtractJson).toHaveBeenCalledWith(
        expect.any(String),
        'file',
        expect.objectContaining({
          maxDepth: 2,
          timeout: 30000,
          followRedirects: true,
          userAgent: 'RealChallenge-EmailParser/1.0',
        })
      );
    });

    it('should use default values for optional parameters', async () => {
      mockEmailParserService.parseEmailAndExtractJson.mockResolvedValue(mockSuccessResponse);

      await controller.parseEmail(mockFile);

      expect(mockEmailParserService.parseEmailAndExtractJson).toHaveBeenCalledWith(
        expect.any(String),
        'file',
        expect.objectContaining({
          maxDepth: 2,
          timeout: 30000,
        })
      );
    });

    it('should handle NotFoundException from service', async () => {
      const notFoundError = new NotFoundException('Email file not found');
      mockEmailParserService.parseEmailAndExtractJson.mockRejectedValue(notFoundError);

      await expect(controller.parseEmail(mockFile, 2, 30000))
        .rejects.toThrow(NotFoundException);
    });

    it('should handle UnprocessableEntityException from service', async () => {
      const unprocessableError = new UnprocessableEntityException('No valid JSON data could be extracted');
      mockEmailParserService.parseEmailAndExtractJson.mockRejectedValue(unprocessableError);

      await expect(controller.parseEmail(mockFile, 2, 30000))
        .rejects.toThrow(UnprocessableEntityException);
    });

    it('should handle unexpected errors', async () => {
      const unexpectedError = new Error('Unexpected error');
      mockEmailParserService.parseEmailAndExtractJson.mockRejectedValue(unexpectedError);

      await expect(controller.parseEmail(mockFile, 2, 30000))
        .rejects.toThrow(BadRequestException);
    });

    it('should handle JSON extraction error message', async () => {
      const jsonError = new Error('No valid JSON data could be extracted from the email');
      mockEmailParserService.parseEmailAndExtractJson.mockRejectedValue(jsonError);

      await expect(controller.parseEmail(mockFile, 2, 30000))
        .rejects.toThrow(UnprocessableEntityException);
    });

    it('should clean up temporary files on success', async () => {
      const fs = require('fs');
      const unlinkSpy = jest.spyOn(fs, 'unlinkSync').mockImplementation(() => { });
      const writeFileSpy = jest.spyOn(fs, 'writeFileSync').mockImplementation(() => { });

      mockEmailParserService.parseEmailAndExtractJson.mockResolvedValue(mockSuccessResponse);

      await controller.parseEmail(mockFile, 2, 30000);

      expect(writeFileSpy).toHaveBeenCalled();
      expect(unlinkSpy).toHaveBeenCalled();

      unlinkSpy.mockRestore();
      writeFileSpy.mockRestore();
    });

    it('should clean up temporary files on error', async () => {
      const fs = require('fs');
      const unlinkSpy = jest.spyOn(fs, 'unlinkSync').mockImplementation(() => { });
      const writeFileSpy = jest.spyOn(fs, 'writeFileSync').mockImplementation(() => { });
      const existsSyncSpy = jest.spyOn(fs, 'existsSync').mockReturnValue(true);

      const error = new Error('Processing error');
      mockEmailParserService.parseEmailAndExtractJson.mockRejectedValue(error);

      await expect(controller.parseEmail(mockFile, 2, 30000))
        .rejects.toThrow(BadRequestException);

      expect(writeFileSpy).toHaveBeenCalled();
      expect(existsSyncSpy).toHaveBeenCalled();
      expect(unlinkSpy).toHaveBeenCalled();

      unlinkSpy.mockRestore();
      writeFileSpy.mockRestore();
      existsSyncSpy.mockRestore();
    });
  });
});