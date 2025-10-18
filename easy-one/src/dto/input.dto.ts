import { IsNotEmpty, IsString, ValidateNested, IsArray, IsObject, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Verdict DTO for security verdicts
 */
export class VerdictDto {
  @ApiProperty({
    description: 'Verdict status',
    example: 'PASS'
  })
  @IsString()
  @IsNotEmpty()
  status: string;
}

/**
 * Action DTO for SES action
 */
export class ActionDto {
  @ApiProperty({
    description: 'Action type',
    example: 'SNS'
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Topic ARN',
    example: 'arn:aws:sns:us-east-1:012345678912:example-topic'
  })
  @IsString()
  @IsNotEmpty()
  topicArn: string;
}

/**
 * Header DTO for email headers
 */
export class HeaderDto {
  @ApiProperty({
    description: 'Header name',
    example: 'From'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Header value',
    example: 'sender@example.com'
  })
  @IsString()
  @IsNotEmpty()
  value: string;
}

/**
 * Common Headers DTO
 */
export class CommonHeadersDto {
  @ApiProperty({
    description: 'Return path',
    example: '0000014fbe1c09cf-7cb9f704-7531-4e53-89a1-5fa9744f5eb6-000000@amazonses.com'
  })
  @IsString()
  @IsNotEmpty()
  returnPath: string;

  @ApiProperty({
    description: 'From addresses',
    example: ['sender@example.com']
  })
  @IsArray()
  @IsString({ each: true })
  from: string[];

  @ApiProperty({
    description: 'Date',
    example: 'Fri, 11 Sep 2015 20:32:32 +0000'
  })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({
    description: 'To addresses',
    example: ['recipient@example.com']
  })
  @IsArray()
  @IsString({ each: true })
  to: string[];

  @ApiProperty({
    description: 'CC addresses',
    example: ['cc@example.com', 'cc2@example.com']
  })
  @IsArray()
  @IsString({ each: true })
  cc: string[];

  @ApiProperty({
    description: 'Message ID',
    example: '<61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com>'
  })
  @IsString()
  @IsNotEmpty()
  messageId: string;

  @ApiProperty({
    description: 'Subject',
    example: 'Example subject'
  })
  @IsString()
  @IsNotEmpty()
  subject: string;
}

/**
 * Receipt DTO for SES receipt information
 */
export class ReceiptDto {
  @ApiProperty({
    description: 'Processing timestamp',
    example: '2015-09-11T20:32:33.936Z'
  })
  @IsString()
  @IsNotEmpty()
  timestamp: string;

  @ApiProperty({
    description: 'Processing time in milliseconds',
    example: 222
  })
  @IsNumber()
  @IsNotEmpty()
  processingTimeMillis: number;

  @ApiProperty({
    description: 'Recipients',
    example: ['recipient@example.com']
  })
  @IsArray()
  @IsString({ each: true })
  recipients: string[];

  @ApiProperty({
    description: 'Spam verdict',
    type: VerdictDto
  })
  @ValidateNested()
  @Type(() => VerdictDto)
  @IsObject()
  spamVerdict: VerdictDto;

  @ApiProperty({
    description: 'Virus verdict',
    type: VerdictDto
  })
  @ValidateNested()
  @Type(() => VerdictDto)
  @IsObject()
  virusVerdict: VerdictDto;

  @ApiProperty({
    description: 'SPF verdict',
    type: VerdictDto
  })
  @ValidateNested()
  @Type(() => VerdictDto)
  @IsObject()
  spfVerdict: VerdictDto;

  @ApiProperty({
    description: 'DKIM verdict',
    type: VerdictDto
  })
  @ValidateNested()
  @Type(() => VerdictDto)
  @IsObject()
  dkimVerdict: VerdictDto;

  @ApiProperty({
    description: 'DMARC verdict',
    type: VerdictDto
  })
  @ValidateNested()
  @Type(() => VerdictDto)
  @IsObject()
  dmarcVerdict: VerdictDto;

  @ApiProperty({
    description: 'DMARC policy',
    example: 'reject'
  })
  @IsString()
  @IsNotEmpty()
  dmarcPolicy: string;

  @ApiProperty({
    description: 'Action information',
    type: ActionDto
  })
  @ValidateNested()
  @Type(() => ActionDto)
  @IsObject()
  action: ActionDto;
}

/**
 * Mail DTO for SES mail information
 */
export class MailDto {
  @ApiProperty({
    description: 'Mail timestamp',
    example: '2015-09-11T20:32:33.936Z'
  })
  @IsString()
  @IsNotEmpty()
  timestamp: string;

  @ApiProperty({
    description: 'Mail source',
    example: '61967230-7A45-4A9D-BEC9-87CBCF2211C9@example.com'
  })
  @IsString()
  @IsNotEmpty()
  source: string;

  @ApiProperty({
    description: 'Message ID',
    example: 'd6iitobk75ur44p8kdnnp7g2n800'
  })
  @IsString()
  @IsNotEmpty()
  messageId: string;

  @ApiProperty({
    description: 'Destination addresses',
    example: ['recipient@example.com']
  })
  @IsArray()
  @IsString({ each: true })
  destination: string[];

  @ApiProperty({
    description: 'Headers truncated flag',
    example: false
  })
  @IsBoolean()
  @IsNotEmpty()
  headersTruncated: boolean;

  @ApiProperty({
    description: 'Email headers',
    type: [HeaderDto]
  })
  @ValidateNested({ each: true })
  @Type(() => HeaderDto)
  @IsArray()
  headers: HeaderDto[];

  @ApiProperty({
    description: 'Common headers',
    type: CommonHeadersDto
  })
  @ValidateNested()
  @Type(() => CommonHeadersDto)
  @IsObject()
  commonHeaders: CommonHeadersDto;
}

/**
 * SES DTO for SES information
 */
export class SesDto {
  @ApiProperty({
    description: 'Receipt information',
    type: ReceiptDto
  })
  @ValidateNested()
  @Type(() => ReceiptDto)
  @IsObject()
  receipt: ReceiptDto;

  @ApiProperty({
    description: 'Mail information',
    type: MailDto
  })
  @ValidateNested()
  @Type(() => MailDto)
  @IsObject()
  mail: MailDto;
}

/**
 * Record DTO for individual SES record
 */
export class RecordDto {
  @ApiProperty({
    description: 'Event version',
    example: '1.0'
  })
  @IsString()
  @IsNotEmpty()
  eventVersion: string;

  @ApiProperty({
    description: 'SES information',
    type: SesDto
  })
  @ValidateNested()
  @Type(() => SesDto)
  @IsObject()
  ses: SesDto;

  @ApiProperty({
    description: 'Event source',
    example: 'aws:ses'
  })
  @IsString()
  @IsNotEmpty()
  eventSource: string;
}

/**
 * Input DTO for AWS SES mapping endpoint
 * This represents the structure of the incoming AWS SES JSON
 */
export class MappingInputDto {
  @ApiProperty({
    description: 'Array of SES records',
    type: [RecordDto]
  })
  @ValidateNested({ each: true })
  @Type(() => RecordDto)
  @IsArray()
  Records: RecordDto[];
}
