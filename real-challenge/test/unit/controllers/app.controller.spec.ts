import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '../../../src/app.controller';
import { AppService } from '../../../src/app.service';

describe('AppController', () => {
    let controller: AppController;
    let appService: AppService;

    const mockAppService = {
        getAppInfo: jest.fn(),
        getHealth: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
            providers: [
                {
                    provide: AppService,
                    useValue: mockAppService,
                },
            ],
        }).compile();

        controller = module.get<AppController>(AppController);
        appService = module.get<AppService>(AppService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    it('should have required dependencies', () => {
        expect(appService).toBeDefined();
    });

    it('should return app info', () => {
        const mockAppInfo = { message: 'Test', version: '1.0.0' };
        mockAppService.getAppInfo.mockReturnValue(mockAppInfo);

        const result = controller.getAppInfo();

        expect(result).toEqual(mockAppInfo);
        expect(appService.getAppInfo).toHaveBeenCalled();
    });

    it('should return health status', () => {
        const mockHealth = { status: 'healthy', uptime: 100 };
        mockAppService.getHealth.mockReturnValue(mockHealth);

        const result = controller.getHealth();

        expect(result).toEqual(mockHealth);
        expect(appService.getHealth).toHaveBeenCalled();
    });
});