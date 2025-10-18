import { Module } from '@nestjs/common';

import { JsonMapperService } from '../mappers/json.mapper';
import { MappingController } from './mapping.controller';
import { MappingService } from './mapping.service';

/**
 * Mapping Module
 * Handles all mapping-related functionality including controllers, services, and mappers
 */
@Module({
    controllers: [MappingController],
    providers: [JsonMapperService, MappingService],
    exports: [JsonMapperService, MappingService],
})
export class MappingModule { }
