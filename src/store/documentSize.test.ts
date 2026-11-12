import {describe, expect, it} from 'vitest';
import {exceedsDocumentLimit, formatDocumentSize, measureDocument} from './documentSize.ts';

describe('measureDocument', () => {
    it('считает символы без крайних пробелов', () => {
        expect(measureDocument('  текст  ')).toEqual({characters: 5, tokens: 2});
    });

    it('для пустого текста возвращает нули', () => {
        expect(measureDocument(' \n ')).toEqual({characters: 0, tokens: 0});
    });

    it('округляет оценку токенов вверх', () => {
        expect(measureDocument('abcd').tokens).toBe(2);
    });
});

describe('exceedsDocumentLimit', () => {
    it('срабатывает только при превышении лимита', () => {
        expect(exceedsDocumentLimit({characters: 11, tokens: 4}, 10)).toBe(true);
        expect(exceedsDocumentLimit({characters: 10, tokens: 4}, 10)).toBe(false);
    });
});

describe('formatDocumentSize', () => {
    it('показывает символы и токены', () => {
        const text = formatDocumentSize({characters: 100, tokens: 34});

        expect(text).toContain('100');
        expect(text).toContain('34');
        expect(text).toContain('символов');
        expect(text).toContain('токенов');
    });
});
