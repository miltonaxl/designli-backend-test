import { Test, TestingModule } from '@nestjs/testing';
import { JsonMapperService } from '../../../src/mappers/json.mapper';
import { MappingInputDto } from '../../../src/dto/input.dto';
import { MappedEntity } from '../../../src/entities/mapped.entity';

/**
 * Unit tests for JsonMapperService
 * Tests the mapping logic in isolation
 */
describe('JsonMapperService', () => {
  let service: JsonMapperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JsonMapperService],
    }).compile();

    service = module.get<JsonMapperService>(JsonMapperService);
  });

  describe('mapInputToEntity', () => {
    const validInput: MappingInputDto = {
      Records: [
        {
          eventVersion: '1.0',
          ses: {
            receipt: {
              timestamp: '2015-09-11T20:32:33.936Z',
              processingTimeMillis: 222,
              recipients: ['recipient@example.com'],
              spamVerdict: { status: 'PASS' },
              virusVerdict: { status: 'PASS' },
              spfVerdict: { status: 'PASS' },
              dkimVerdict: { status: 'PASS' },
              dmarcVerdict: { status: 'PASS' },
              dmarcPolicy: 'reject',
              action: {
                type: 'SNS',
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
              }
            },
            mail: {
              timestamp: '2015-09-11T20:32:33.936Z',
              source: '61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com',
              messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
              destination: ['recipient@example.com'],
              headersTruncated: false,
              headers: [],
              commonHeaders: {
                returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                from: ['sender@example.com'],
                date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                to: ['recipient@example.com'],
                cc: [],
                messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                subject: 'Example subject'
              }
            }
          },
          eventSource: 'aws:ses'
        }
      ]
    };

    it('should map input to entity correctly', () => {
      const result = service.mapInputToEntity(validInput);

      expect(result).toBeInstanceOf(MappedEntity);
      expect(result.spam).toBe(true);
      expect(result.virus).toBe(true);
      expect(result.dns).toBe(true);
      expect(result.mes).toBe('september');
      expect(result.retrasado).toBe(false);
      expect(result.emisor).toBe('61967230-7A45-4A9D-BEC9-87CBCF2211C9');
      expect(result.receptor).toEqual(['recipient']);
    });

    it('should map verdicts correctly', () => {
      const result = service.mapInputToEntity(validInput);

      expect(result.spam).toBe(true);
      expect(result.virus).toBe(true);
      expect(result.dns).toBe(true);
    });

    it('should extract month correctly', () => {
      const result = service.mapInputToEntity(validInput);

      expect(result.mes).toBe('september');
    });

    it('should detect delayed processing', () => {
      const delayedInput = {
        ...validInput,
        Records: [{
          ...validInput.Records[0],
          ses: {
            ...validInput.Records[0].ses,
            receipt: {
              ...validInput.Records[0].ses.receipt,
              processingTimeMillis: 1500
            }
          }
        }]
      };

      const result = service.mapInputToEntity(delayedInput);
      expect(result.retrasado).toBe(true);
    });

    it('should extract email username correctly', () => {
      const result = service.mapInputToEntity(validInput);

      expect(result.emisor).toBe('61967230-7A45-4A9D-BEC9-87CBCF2211C9');
      expect(result.receptor).toEqual(['recipient']);
    });
  });

  describe('validateInput', () => {
    const validInput: MappingInputDto = {
      Records: [
        {
          eventVersion: '1.0',
          ses: {
            receipt: {
              timestamp: '2015-09-11T20:32:33.936Z',
              processingTimeMillis: 222,
              recipients: ['recipient@example.com'],
              spamVerdict: { status: 'PASS' },
              virusVerdict: { status: 'PASS' },
              spfVerdict: { status: 'PASS' },
              dkimVerdict: { status: 'PASS' },
              dmarcVerdict: { status: 'PASS' },
              dmarcPolicy: 'reject',
              action: {
                type: 'SNS',
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
              }
            },
            mail: {
              timestamp: '2015-09-11T20:32:33.936Z',
              source: 'sender@example.com',
              messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
              destination: ['recipient@example.com'],
              headersTruncated: false,
              headers: [],
              commonHeaders: {
                returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                from: ['sender@example.com'],
                date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                to: ['recipient@example.com'],
                cc: [],
                messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                subject: 'Example subject'
              }
            }
          },
          eventSource: 'aws:ses'
        }
      ]
    };

    it('should validate valid input without errors', () => {
      expect(() => service.validateInput(validInput)).not.toThrow();
    });

    it('should throw error for empty Records array', () => {
      const invalidInput = { Records: [] };
      expect(() => service.validateInput(invalidInput as any)).toThrow('Records array is required and must not be empty');
    });

    it('should throw error for missing SES structure', () => {
      const invalidInput = {
        Records: [{ eventVersion: '1.0', eventSource: 'aws:ses' }]
      };
      expect(() => service.validateInput(invalidInput as any)).toThrow('Missing required SES structure');
    });
  });

  describe('mapAndCreateResponse', () => {
    const validInput: MappingInputDto = {
      Records: [
        {
          eventVersion: '1.0',
          ses: {
            receipt: {
              timestamp: '2015-09-11T20:32:33.936Z',
              processingTimeMillis: 222,
              recipients: ['recipient@example.com'],
              spamVerdict: { status: 'PASS' },
              virusVerdict: { status: 'PASS' },
              spfVerdict: { status: 'PASS' },
              dkimVerdict: { status: 'PASS' },
              dmarcVerdict: { status: 'PASS' },
              dmarcPolicy: 'reject',
              action: {
                type: 'SNS',
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
              }
            },
            mail: {
              timestamp: '2015-09-11T20:32:33.936Z',
              source: '61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com',
              messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
              destination: ['recipient@example.com'],
              headersTruncated: false,
              headers: [],
              commonHeaders: {
                returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                from: ['sender@example.com'],
                date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                to: ['recipient@example.com'],
                cc: [],
                messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                subject: 'Example subject'
              }
            }
          },
          eventSource: 'aws:ses'
        }
      ]
    };

    it('should create successful response with mapped data', () => {
      const result = service.mapAndCreateResponse(validInput);

      expect(result.success).toBe(true);
      expect(result.data.spam).toBe(true);
      expect(result.data.virus).toBe(true);
      expect(result.data.dns).toBe(true);
      expect(result.data.mes).toBe('september');
      expect(result.data.retrasado).toBe(false);
      expect(result.message).toBe('AWS SES JSON mapped successfully');
      expect(result.timestamp).toBeDefined();
    });
  });
});
