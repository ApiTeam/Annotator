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

    it('распознаёт OK после подробного перечисления критериев', () => {
        const report = [
            '1. Присутствует суть предписания и круг лиц — да (порядок отсрочки).',
            '2. Указаны права, обязанности или ответственность — да (право на отсрочку).',
            '3. Отражены процессуальные правила — да (порядок подачи заявления).',
            '4. Указаны даты вступления в силу — да (со дня опубликования).',
            '5. Нет лишней информации — да.',
            '',
            'OK',
        ].join('\n');

        expect(isValidationPassed(report)).toBe(true);
    });

    it('не считает прохождением OK внутри пункта списка', () => {
        const report = [
            '1. Суть предписания — OK.',
            '2. Права и обязанности — не указаны.',
        ].join('\n');

        expect(isValidationPassed(report)).toBe(false);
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
