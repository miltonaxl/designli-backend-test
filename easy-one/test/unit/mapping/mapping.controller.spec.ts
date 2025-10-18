import { Test, TestingModule } from '@nestjs/testing';
import { MappingController } from '../../../src/mapping/mapping.controller';
import { MappingService } from '../../../src/mapping/mapping.service';
import { MappingInputDto } from '../../../src/dto/input.dto';
import { MappingResponseDto } from '../../../src/dto/output.dto';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';

describe('MappingController', () => {
    let controller: MappingController;
    let mappingService: MappingService;

    const mockMappingService = {
        processMapping: jest.fn(),
        validateBusinessRules: jest.fn(),
        getMappingStatistics: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MappingController],
            providers: [
                {
                    provide: MappingService,
                    useValue: mockMappingService,
                },
            ],
        }).compile();

        controller = module.get<MappingController>(MappingController);
        mappingService = module.get<MappingService>(MappingService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('mapJson', () => {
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

        it('should successfully map JSON and return response', async () => {
            mockMappingService.validateBusinessRules.mockReturnValue(true);
            mockMappingService.processMapping.mockResolvedValue(mockResponse);

            const result = await controller.mapJson(validInput);

            expect(mockMappingService.validateBusinessRules).toHaveBeenCalledWith(validInput);
            expect(mockMappingService.processMapping).toHaveBeenCalledWith(validInput);
            expect(result).toEqual(mockResponse);
        });

        it('should throw BadRequestException for validation errors', async () => {
            const validationError = new Error('Invalid input: Records array is required');
            mockMappingService.validateBusinessRules.mockImplementation(() => {
                throw validationError;
            });

            await expect(controller.mapJson(validInput)).rejects.toThrow(BadRequestException);
            expect(mockMappingService.processMapping).not.toHaveBeenCalled();
        });

        it('should throw BadRequestException for business rule violations', async () => {
            const businessRuleError = new Error('Invalid input: No SES records found');
            mockMappingService.validateBusinessRules.mockImplementation(() => {
                throw businessRuleError;
            });

            await expect(controller.mapJson(validInput)).rejects.toThrow(BadRequestException);
            expect(mockMappingService.processMapping).not.toHaveBeenCalled();
        });

        it('should throw BadRequestException for mapping errors', async () => {
            const mappingError = new Error('Invalid input: Missing required SES structure');
            mockMappingService.validateBusinessRules.mockReturnValue(true);
            mockMappingService.processMapping.mockRejectedValue(mappingError);

            await expect(controller.mapJson(validInput)).rejects.toThrow(BadRequestException);
        });

        it('should throw InternalServerErrorException for unexpected errors', async () => {
            const unexpectedError = new Error('Database connection failed');
            mockMappingService.validateBusinessRules.mockReturnValue(true);
            mockMappingService.processMapping.mockRejectedValue(unexpectedError);

            await expect(controller.mapJson(validInput)).rejects.toThrow(InternalServerErrorException);
        });
    });

});
