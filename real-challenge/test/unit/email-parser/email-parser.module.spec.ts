import { Test, TestingModule } from '@nestjs/testing';
import { EmailParserModule } from '../../../src/email-parser/email-parser.module';

describe('EmailParserModule', () => {
    let module: TestingModule;

    beforeEach(async () => {
        module = await Test.createTestingModule({
            imports: [EmailParserModule],
        }).compile();
    });

    afterEach(async () => {
        await module.close();
    });

    it('should be defined', () => {
        expect(module).toBeDefined();
    });
});
