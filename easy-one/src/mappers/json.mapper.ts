import { Injectable } from '@nestjs/common';
import { MappingInputDto } from '../dto/input.dto';
import { MappedEntity } from '../entities/mapped.entity';
import { MappingResponseDto } from '../dto/output.dto';

/**
 * JSON Mapper Service
 * Handles the transformation of AWS SES input JSON to the mapped entity structure
 * Demonstrates field mapping using manual transformation logic
 */
@Injectable()
export class JsonMapperService {
    /**
     * Maps AWS SES input DTO to the target entity structure
     * This method performs the core mapping logic from AWS SES JSON to output structure
     * 
     * @param input - The AWS SES input data to be mapped
     * @returns The mapped entity
     */
    mapInputToEntity(input: MappingInputDto): MappedEntity {
        const mappedEntity = MappedEntity.create();

        // Get the first record (assuming single record processing)
        const record = input.Records[0];
        const ses = record.ses;
        const receipt = ses.receipt;
        const mail = ses.mail;

        // Map spam verdict (PASS = true)
        mappedEntity.spam = receipt.spamVerdict.status === 'PASS';

        // Map virus verdict (PASS = true)
        mappedEntity.virus = receipt.virusVerdict.status === 'PASS';

        // Map DNS verdicts (all PASS = true)
        mappedEntity.dns = this.mapDnsVerdicts(receipt);

        // Map month from mail timestamp
        mappedEntity.mes = this.extractMonthFromTimestamp(mail.timestamp);

        // Map delayed flag (processingTimeMillis > 1000 = true)
        mappedEntity.retrasado = receipt.processingTimeMillis > 1000;

        // Map sender without domain
        mappedEntity.emisor = this.extractEmailUser(mail.source);

        // Map recipients without domain
        mappedEntity.receptor = mail.destination.map(dest => this.extractEmailUser(dest));

        return mappedEntity;
    }

    /**
     * Maps DNS verdicts to boolean
     * Returns true only if all DNS verdicts (SPF, DKIM, DMARC) are PASS
     * 
     * @param receipt - Receipt information from SES
     * @returns boolean indicating if all DNS verdicts passed
     */
    private mapDnsVerdicts(receipt: any): boolean {
        const spfPass = receipt.spfVerdict.status === 'PASS';
        const dkimPass = receipt.dkimVerdict.status === 'PASS';
        const dmarcPass = receipt.dmarcVerdict.status === 'PASS';

        return spfPass && dkimPass && dmarcPass;
    }

    /**
     * Extracts month from timestamp as text
     * 
     * @param timestamp - ISO timestamp string
     * @returns Month name in lowercase
     */
    private extractMonthFromTimestamp(timestamp: string): string {
        const date = new Date(timestamp);
        const months = [
            'january', 'february', 'march', 'april', 'may', 'june',
            'july', 'august', 'september', 'october', 'november', 'december'
        ];

        return months[date.getMonth()];
    }

    /**
     * Extracts username from email address (removes domain part)
     * 
     * @param email - Full email address
     * @returns Username part without domain
     */
    private extractEmailUser(email: string): string {
        if (!email || !email.includes('@')) {
            return email || '';
        }

        return email.split('@')[0];
    }

    /**
     * Creates a successful response with mapped data
     * Wraps the mapped entity in a standardized response format
     * 
     * @param mappedEntity - The mapped entity to include in response
     * @returns Standardized response DTO
     */
    createSuccessResponse(mappedEntity: MappedEntity): MappingResponseDto {
        return {
            success: true,
            data: mappedEntity,
            message: 'AWS SES JSON mapped successfully',
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Validates the AWS SES input data before mapping
     * Performs additional business logic validation
     * 
     * @param input - Input data to validate
     * @throws Error if validation fails
     */
    validateInput(input: MappingInputDto): void {
        // Validate Records array
        if (!input.Records || !Array.isArray(input.Records) || input.Records.length === 0) {
            throw new Error('Invalid input: Records array is required and must not be empty');
        }

        const record = input.Records[0];

        // Validate record structure
        if (!record.ses || !record.ses.receipt || !record.ses.mail) {
            throw new Error('Invalid input: Missing required SES structure');
        }

        const receipt = record.ses.receipt;
        const mail = record.ses.mail;

        // Validate required verdicts
        const requiredVerdicts = ['spamVerdict', 'virusVerdict', 'spfVerdict', 'dkimVerdict', 'dmarcVerdict'];
        for (const verdict of requiredVerdicts) {
            if (!receipt[verdict] || !receipt[verdict].status) {
                throw new Error(`Invalid input: Missing or invalid ${verdict}`);
            }
        }

        // Validate processing time
        if (receipt.processingTimeMillis === undefined || receipt.processingTimeMillis === null || typeof receipt.processingTimeMillis !== 'number') {
            throw new Error('Invalid input: processingTimeMillis must be a valid number');
        }

        // Validate mail timestamp
        if (!mail.timestamp || isNaN(Date.parse(mail.timestamp))) {
            throw new Error('Invalid input: mail timestamp must be a valid ISO date');
        }

        // Validate mail source and destination
        if (!mail.source || !mail.destination || !Array.isArray(mail.destination) || mail.destination.length === 0) {
            throw new Error('Invalid input: mail source and destination are required');
        }
    }

    /**
     * Maps input and creates response in one operation
     * Convenience method that combines validation, mapping, and response creation
     * 
     * @param input - Input data to process
     * @returns Standardized response with mapped data
     */
    mapAndCreateResponse(input: MappingInputDto): MappingResponseDto {
        // Validate input
        this.validateInput(input);

        // Map input to entity
        const mappedEntity = this.mapInputToEntity(input);

        // Create and return response
        return this.createSuccessResponse(mappedEntity);
    }
}
