import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { MappingInputDto, RecordDto, SesDto, ReceiptDto, MailDto, VerdictDto, ActionDto, HeaderDto, CommonHeadersDto } from '../../../src/dto/input.dto';

describe('Input DTOs', () => {
    describe('VerdictDto', () => {
        it('should validate correctly with valid data', async () => {
            const verdict = plainToClass(VerdictDto, { status: 'PASS' });
            const errors = await validate(verdict);
            expect(errors).toHaveLength(0);
        });

        it('should fail validation with empty status', async () => {
            const verdict = plainToClass(VerdictDto, { status: '' });
            const errors = await validate(verdict);
            expect(errors).toHaveLength(1);
            expect(errors[0].property).toBe('status');
        });

        it('should fail validation with missing status', async () => {
            const verdict = plainToClass(VerdictDto, {});
            const errors = await validate(verdict);
            expect(errors).toHaveLength(1);
            expect(errors[0].property).toBe('status');
        });
    });

    describe('ActionDto', () => {
        it('should validate correctly with valid data', async () => {
            const action = plainToClass(ActionDto, {
                type: 'SNS',
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
            });
            const errors = await validate(action);
            expect(errors).toHaveLength(0);
        });

        it('should fail validation with missing type', async () => {
            const action = plainToClass(ActionDto, {
                topicArn: 'arn:aws:sns:us-east-1:012345678912:example-topic'
            });
            const errors = await validate(action);
            expect(errors).toHaveLength(1);
            expect(errors[0].property).toBe('type');
        });
    });

    describe('HeaderDto', () => {
        it('should validate correctly with valid data', async () => {
            const header = plainToClass(HeaderDto, {
                name: 'From',
                value: 'sender@example.com'
            });
            const errors = await validate(header);
            expect(errors).toHaveLength(0);
        });

        it('should fail validation with missing name', async () => {
            const header = plainToClass(HeaderDto, {
                value: 'sender@example.com'
            });
            const errors = await validate(header);
            expect(errors).toHaveLength(1);
            expect(errors[0].property).toBe('name');
        });
    });

    describe('CommonHeadersDto', () => {
        it('should validate correctly with valid data', async () => {
            const headers = plainToClass(CommonHeadersDto, {
                returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                from: ['sender@example.com'],
                date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                to: ['recipient@example.com'],
                cc: ['cc@example.com'],
                messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                subject: 'Example subject'
            });
            const errors = await validate(headers);
            expect(errors).toHaveLength(0);
        });
    });

    describe('ReceiptDto', () => {
        it('should validate correctly with valid data', async () => {
            const receipt = plainToClass(ReceiptDto, {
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
            });
            const errors = await validate(receipt);
            expect(errors).toHaveLength(0);
        });

        it('should fail validation with invalid processingTimeMillis type', async () => {
            const receipt = plainToClass(ReceiptDto, {
                timestamp: '2015-09-11T20:32:33.936Z',
                processingTimeMillis: 'invalid',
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
            });
            const errors = await validate(receipt);
            expect(errors.length).toBeGreaterThan(0);
        });
    });

    describe('MailDto', () => {
        it('should validate correctly with valid data', async () => {
            const mail = plainToClass(MailDto, {
                timestamp: '2015-09-11T20:32:33.936Z',
                source: 'sender@example.com',
                messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
                destination: ['recipient@example.com'],
                headersTruncated: false,
                headers: [
                    {
                        name: 'From',
                        value: 'sender@example.com'
                    }
                ],
                commonHeaders: {
                    returnPath: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com',
                    from: ['sender@example.com'],
                    date: 'Fri, 11 Sep 2015 20:32:32 +0000',
                    to: ['recipient@example.com'],
                    cc: [],
                    messageId: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>',
                    subject: 'Example subject'
                }
            });
            const errors = await validate(mail);
            expect(errors).toHaveLength(0);
        });

        it('should fail validation with invalid headersTruncated type', async () => {
            const mail = plainToClass(MailDto, {
                timestamp: '2015-09-11T20:32:33.936Z',
                source: 'sender@example.com',
                messageId: 'd6iitobk75ur44p8kdnnp7g2n800',
                destination: ['recipient@example.com'],
                headersTruncated: 'invalid',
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
            });
            const errors = await validate(mail);
            expect(errors.length).toBeGreaterThan(0);
        });
    });

    describe('MappingInputDto', () => {
        it('should validate correctly with valid AWS SES data', async () => {
            const input = plainToClass(MappingInputDto, {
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
            });
            const errors = await validate(input);
            expect(errors).toHaveLength(0);
        });

        it('should validate empty Records array (this passes because @IsArray allows empty arrays)', async () => {
            const input = plainToClass(MappingInputDto, { Records: [] });
            const errors = await validate(input);
            // Empty arrays are valid according to @IsArray, so this test verifies that
            expect(errors.length).toBe(0);
        });

        it('should fail validation with missing Records property', async () => {
            const input = plainToClass(MappingInputDto, {});
            const errors = await validate(input);
            expect(errors.length).toBeGreaterThan(0);
        });
    });
});
