import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from '../../../src/app.service';

describe('AppService', () => {
    let service: AppService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [AppService],
        }).compile();

        service = module.get<AppService>(AppService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should return app info', () => {
        const result = service.getAppInfo();
        expect(result).toHaveProperty('message');
        expect(result).toHaveProperty('version');
        expect(result).toHaveProperty('timestamp');
        expect(result).toHaveProperty('status');
    });

    it('should return health status', () => {
        const result = service.getHealth();
        expect(result).toHaveProperty('status');
        expect(result).toHaveProperty('timestamp');
        expect(result).toHaveProperty('uptime');
        expect(result).toHaveProperty('memory');
    });
});