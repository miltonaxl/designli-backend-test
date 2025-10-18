import { Injectable } from '@nestjs/common';

/**
 * Main application service
 * Provides application-level business logic and utilities
 */
@Injectable()
export class AppService {
    /**
     * Get application information
     * Returns basic information about the API
     */
    getAppInfo() {
        return {
            message: 'Welcome to Easy One API - JSON Mapping Service',
            version: '1.0.0',
            timestamp: new Date().toISOString(),
            status: 'running',
            description: 'NestJS API for JSON to class mapping using mapper library',
            endpoints: {
                mapping: '/api/map',
                docs: '/api/docs',
                health: '/api/health'
            }
        };
    }

    /**
     * Get application health status
     * Returns health check information
     */
    getHealth() {
        return {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            version: process.version,
            platform: process.platform
        };
    }
}
