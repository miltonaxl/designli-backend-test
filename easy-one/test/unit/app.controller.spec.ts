import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '../../src/app.controller';
import { AppService } from '../../src/app.service';

/**
 * Unit tests for AppController
 * Tests the controller logic in isolation
 */
describe('AppController', () => {
    let appController: AppController;
    let appService: AppService;

    beforeEach(async () => {
        const app: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
            providers: [AppService],
        }).compile();

        appController = app.get<AppController>(AppController);
        appService = app.get<AppService>(AppService);
    });

    describe('getAppInfo', () => {
        it('should return application information', () => {
            const result = appController.getAppInfo();

            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('version');
            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('timestamp');
            expect(result).toHaveProperty('description');
            expect(result).toHaveProperty('endpoints');
            expect(result.status).toBe('running');
            expect(result.version).toBe('1.0.0');
        });

        it('should return information with correct structure', () => {
            const result = appController.getAppInfo();

            expect(result.endpoints).toHaveProperty('mapping');
            expect(result.endpoints).toHaveProperty('docs');
            expect(result.endpoints).toHaveProperty('health');
            expect(result.endpoints.mapping).toBe('/api/map');
        });
    });

    describe('getHealth', () => {
        it('should return health status', () => {
            const result = appController.getHealth();

            expect(result).toHaveProperty('status');
            expect(result).toHaveProperty('timestamp');
            expect(result).toHaveProperty('uptime');
            expect(result).toHaveProperty('memory');
            expect(result).toHaveProperty('version');
            expect(result).toHaveProperty('platform');
            expect(result.status).toBe('healthy');
        });

        it('should return valid timestamp', () => {
            const result = appController.getHealth();
            const timestamp = new Date(result.timestamp);

            expect(timestamp).toBeInstanceOf(Date);
            expect(timestamp.getTime()).not.toBeNaN();
        });

        it('should return valid uptime', () => {
            const result = appController.getHealth();

            expect(typeof result.uptime).toBe('number');
            expect(result.uptime).toBeGreaterThanOrEqual(0);
        });
    });
});
