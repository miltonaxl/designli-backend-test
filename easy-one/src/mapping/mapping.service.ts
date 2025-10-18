import { Injectable, Logger } from '@nestjs/common';
import { JsonMapperService } from '../mappers/json.mapper';
import { MappingInputDto } from '../dto/input.dto';
import { MappingResponseDto } from '../dto/output.dto';

/**
 * Mapping Service
 * Business logic service for handling JSON mapping operations
 * Acts as a bridge between the controller and the mapper
 */
@Injectable()
export class MappingService {
    private readonly logger = new Logger(MappingService.name);

    constructor(private readonly jsonMapperService: JsonMapperService) { }

    /**
     * Process mapping request
     * Main business logic method that orchestrates the mapping process
     * 
     * @param input - Input data to be mapped
     * @returns Promise<MappingResponseDto> - The mapped response
     */
    async processMapping(input: MappingInputDto): Promise<MappingResponseDto> {
        try {
            this.logger.log('Starting JSON mapping process', {
                recordsCount: input.Records.length,
            });

            // Perform the mapping operation
            const result = this.jsonMapperService.mapAndCreateResponse(input);

            this.logger.log('JSON mapping completed successfully', {
                mappedFields: Object.keys(result.data),
            });

            return result;
        } catch (error) {
            this.logger.error('Error during JSON mapping process', {
                error: error.message,
                stack: error.stack,
            });

            // Re-throw the error to be handled by the controller
            throw error;
        }
    }

    /**
     * Validate input data
     * Performs additional business logic validation beyond DTO validation
     * 
     * @param input - Input data to validate
     * @returns boolean - True if valid
     */
    validateBusinessRules(input: MappingInputDto): boolean {
        this.logger.debug('Validating business rules', { recordsCount: input.Records.length });

        // Business rule: Validate SES record structure
        if (input.Records.length === 0) {
            this.logger.warn('No SES records found');
            return false;
        }

        const record = input.Records[0];
        if (!record.ses || !record.ses.receipt || !record.ses.mail) {
            this.logger.warn('Invalid SES record structure');
            return false;
        }

        return true;
    }

    /**
     * Get mapping statistics
     * Returns information about mapping operations (for monitoring/debugging)
     * 
     * @returns Object with mapping statistics
     */
    getMappingStats() {
        return {
            serviceName: 'MappingService',
            version: '1.0.0',
            supportedMappings: [
                'user.name -> fullName',
                'user.email -> emailAddress',
                'user.age -> userAge',
                'user.address.street -> location.streetAddress',
                'user.address.city -> location.cityName',
                'user.address.country -> location.countryCode',
                'metadata.timestamp -> processingInfo.processedAt',
                'metadata.version -> processingInfo.schemaVersion',
            ],
            timestamp: new Date().toISOString(),
        };
    }
}
