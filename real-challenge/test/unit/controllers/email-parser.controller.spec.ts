import { Test, TestingModule } from '@nestjs/testing';
import { EmailParserController } from '../../../src/email-parser/email-parser.controller';
import { EmailParserService } from '../../../src/services/email-parser.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('EmailParserController', () => {
  let controller: EmailParserController;
  let emailParserService: jest.Mocked<EmailParserService>;

  const mockEmailParserService = {
    validateEmailSource: jest.fn(),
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
    it('should throw BadRequestException when file is missing', async () => {
      await expect(controller.parseEmail(null, 2, 30000))
        .rejects.toThrow(BadRequestException);
    });
  });
});