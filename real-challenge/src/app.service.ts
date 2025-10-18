import { Injectable } from '@nestjs/common';

/**
 * Main application service for Real Challenge
 * Provides application-level business logic and utilities
 */
@Injectable()
export class AppService {
    /**
     * Get application information
     * Returns basic information about the Real Challenge API
     */
    getAppInfo() {
        return {
            message: 'Welcome to Real Challenge API - Advanced Email Parser Service',
            version: '1.0.0',
            timestamp: new Date().toISOString(),
            status: 'running',
            description: 'NestJS API for advanced email parsing with JSON extraction from multiple sources',
            features: [
                'Email parsing with mail-parser',
                'JSON extraction from attachments',
                'JSON extraction from direct links',
                'Nested link resolution and web scraping',
                'Advanced error handling and validation'
            ],
            endpoints: {
                emailParser: '/api/parse-email',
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
            platform: process.platform,
            services: {
                emailParser: 'active',
                fileHandler: 'active',
                webScraper: 'active',
                jsonExtractor: 'active'
            }
        };
    }
}
