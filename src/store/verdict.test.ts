import {describe, expect, it} from 'vitest';
import {isValidationPassed, normalizeVerdict} from './verdict.ts';

describe('normalizeVerdict', () => {
    it('убирает markdown, кавычки и завершающие знаки', () => {
        expect(normalizeVerdict('**OK**')).toBe('ok');
        expect(normalizeVerdict('`OK`')).toBe('ok');
        expect(normalizeVerdict('«OK».')).toBe('ok');
    });

    it('убирает префикс вердикта', () => {
        expect(normalizeVerdict('Вердикт: OK')).toBe('ok');
        expect(normalizeVerdict('Ответ — ОК')).toBe('ок');
    });

    it('оставляет только первую строку', () => {
        expect(normalizeVerdict('OK\nНарушений нет')).toBe('ok');
    });

    it('не превращает отчёт о нарушениях в OK', () => {
        expect(normalizeVerdict('Есть нарушения: пункт 2')).toBe('есть нарушения: пункт 2');
    });
});

describe('isValidationPassed', () => {
    it.each([
        'OK',
        'ok',
        'ОК',
        '**OK**',
        '`OK`',
        'OK.',
        'OK!',
        ' OK ',
        'Вердикт: OK',
        'OK\nНарушений нет',
    ])('считает прохождением ответ %j', (report) => {
        expect(isValidationPassed(report)).toBe(true);
    });

    it.each([
        '',
        'Есть нарушения',
        'OK — но есть замечания',
        'Не OK',
        'Нарушены критерии 2 и 4',
    ])('не считает прохождением ответ %j', (report) => {
        expect(isValidationPassed(report)).toBe(false);
    });
});
