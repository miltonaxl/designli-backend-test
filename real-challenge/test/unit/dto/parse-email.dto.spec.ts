import { ParseEmailDto } from '../../../src/dto/parse-email.dto';

describe('ParseEmailDto', () => {
    it('should create DTO instance', () => {
        const dto = new ParseEmailDto();
        expect(dto).toBeDefined();
    });
});
