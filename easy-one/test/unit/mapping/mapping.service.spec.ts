import { Test, TestingModule } from '@nestjs/testing';
import { MappingService } from '../../../src/mapping/mapping.service';
import { JsonMapperService } from '../../../src/mappers/json.mapper';
import { MappingInputDto } from '../../../src/dto/input.dto';
import { MappingResponseDto } from '../../../src/dto/output.dto';

describe('MappingService', () => {
    let service: MappingService;
    let jsonMapperService: JsonMapperService;

    const mockJsonMapperService = {
        mapAndCreateResponse: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                MappingService,
                {
                    provide: JsonMapperService,
                    useValue: mockJsonMapperService,
                },
            ],
        }).compile();

        service = module.get<MappingService>(MappingService);
        jsonMapperService = module.get<JsonMapperService>(JsonMapperService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('processMapping', () => {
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

        const mockResponse: MappingResponseDto = {
            success: true,
            data: {
                spam: true,
                virus: true,
                dns: true,
                mes: 'september',
                retrasado: false,
                emisor: '61967230-7A45-4A9D-BEC9-87CBCF2211C9',
                receptor: ['recipient'],
                toObject: () => ({
                    spam: true,
                    virus: true,
                    dns: true,
                    mes: 'september',
                    retrasado: false,
                    emisor: '61967230-7A45-4A9D-BEC9-87CBCF2211C9',
                    receptor: ['recipient']
                })
            } as any,
            message: 'AWS SES JSON mapped successfully',
            timestamp: '2023-12-01T10:30:00Z'
        };

        it('should successfully process mapping', async () => {
            mockJsonMapperService.mapAndCreateResponse.mockReturnValue(mockResponse);

            const result = await service.processMapping(validInput);

            expect(mockJsonMapperService.mapAndCreateResponse).toHaveBeenCalledWith(validInput);
            expect(result).toEqual(mockResponse);
        });

        it('should handle mapping errors and re-throw them', async () => {
            const mappingError = new Error('Invalid input: Missing required SES structure');
            mockJsonMapperService.mapAndCreateResponse.mockImplementation(() => {
                throw mappingError;
            });

            await expect(service.processMapping(validInput)).rejects.toThrow(mappingError);
            expect(mockJsonMapperService.mapAndCreateResponse).toHaveBeenCalledWith(validInput);
        });
    });

    describe('validateBusinessRules', () => {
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

        it('should return true for valid input', () => {
            const result = service.validateBusinessRules(validInput);
            expect(result).toBe(true);
        });

        it('should return false for empty Records array', () => {
            const invalidInput = { Records: [] } as any;
            const result = service.validateBusinessRules(invalidInput);
            expect(result).toBe(false);
        });

        it('should return false for missing SES structure', () => {
            const invalidInput = {
                Records: [{ eventVersion: '1.0', eventSource: 'aws:ses' }]
            } as any;
            const result = service.validateBusinessRules(invalidInput);
            expect(result).toBe(false);
        });
    });

    describe('getMappingStatistics', () => {
        it('should return mapping statistics', () => {
            const result = service.getMappingStats();

            expect(result).toHaveProperty('serviceName');
            expect(result).toHaveProperty('version');
            expect(result).toHaveProperty('supportedMappings');
            expect(result).toHaveProperty('timestamp');
            expect(typeof result.serviceName).toBe('string');
            expect(typeof result.version).toBe('string');
            expect(Array.isArray(result.supportedMappings)).toBe(true);
            expect(typeof result.timestamp).toBe('string');
        });
    });
});
