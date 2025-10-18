import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

/**
 * Main application controller for Real Challenge
 * Provides basic application information and health check endpoints
 */
@ApiTags('app')
@Controller()
export class AppController {
    constructor(private readonly appService: AppService) { }

    /**
     * Application info endpoint
     * Returns basic information about the Real Challenge API
     */
    @Get()
    @ApiOperation({
        summary: 'Get application information',
        description: 'Returns basic information about the Real Challenge Email Parser API'
    })
    @ApiResponse({
        status: 200,
        description: 'Application information retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string' },
                version: { type: 'string' },
                timestamp: { type: 'string' },
                status: { type: 'string' }
            }
        }
    })
    getAppInfo() {
        return this.appService.getAppInfo();
    }

    /**
     * Health check endpoint
     * Returns application health status
     */
    @Get('health')
    @ApiOperation({
        summary: 'Health check',
        description: 'Check if the Real Challenge application is running properly'
    })
    @ApiResponse({
        status: 200,
        description: 'Application is healthy',
        schema: {
            type: 'object',
            properties: {
                status: { type: 'string' },
                timestamp: { type: 'string' },
                uptime: { type: 'number' }
            }
        }
    })
    getHealth() {
        return this.appService.getHealth();
    }
}
