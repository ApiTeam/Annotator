import {describe, expect, it} from 'vitest';
import {parsePrompt, PROMPT_HEADINGS} from './prompt.ts';

describe('parsePrompt', () => {
    it('делит файл по заголовкам «Промпт аннотации» и «Промпт валидации»', () => {
        const text = [
            '# Инструкция',
            'Вступление, которое не относится к разделам.',
            '',
            `## ${PROMPT_HEADINGS.annotation}`,
            '',
            'Ты юрист-эксперт.',
            'Составь аннотацию документа.',
            '',
            `## ${PROMPT_HEADINGS.validation}`,
            '',
            'Проверь аннотацию по критериям.',
            'Если всё в порядке, ответь OK.',
        ].join('\n');

        expect(parsePrompt(text)).toEqual({
            annotation: 'Ты юрист-эксперт.\nСоставь аннотацию документа.',
            validation: 'Проверь аннотацию по критериям.\nЕсли всё в порядке, ответь OK.',
        });
    });

    it('игнорирует текст до первого заголовка', () => {
        const text = [
            'Служебная шапка файла.',
            '## Промпт аннотации',
            'Аннотировать.',
            '## Промпт валидации',
            'Проверять.',
        ].join('\n');

        expect(parsePrompt(text)).toEqual({
            annotation: 'Аннотировать.',
            validation: 'Проверять.',
        });
    });

    it('принимает заголовки в любом регистре, с двоеточием и разным числом #', () => {
        const text = [
            '### ПРОМПТ АННОТАЦИИ:',
            'текст аннотации',
            '## промпт валидации:',
            'текст валидации',
        ].join('\n');

        expect(parsePrompt(text)).toEqual({
            annotation: 'текст аннотации',
            validation: 'текст валидации',
        });
    });

    it('принимает жирные заголовки и заголовки без markdown', () => {
        expect(parsePrompt('**Промпт аннотации**\nA\n**Промпт валидации**\nB'))
            .toEqual({annotation: 'A', validation: 'B'});
        expect(parsePrompt('Промпт аннотации\nA\nПромпт валидации\nB'))
            .toEqual({annotation: 'A', validation: 'B'});
    });

    it('сохраняет внутреннюю markdown-разметку раздела', () => {
        const text = [
            '## Промпт аннотации',
            '### Критерии',
            '- первый',
            '- второй',
            '## Промпт валидации',
            'Проверить пункты.',
        ].join('\n');

        expect(parsePrompt(text).annotation).toBe('### Критерии\n- первый\n- второй');
    });

    it('возвращает пустую строку для отсутствующего раздела', () => {
        const text = '## Промпт аннотации\nТолько аннотация.';

        expect(parsePrompt(text)).toEqual({
            annotation: 'Только аннотация.',
            validation: '',
        });
    });

    it('возвращает пустые разделы для пустого текста', () => {
        expect(parsePrompt('')).toEqual({annotation: '', validation: ''});
    });

    it('не поддерживает старый формат с маркерами $$', () => {
        const text = [
            '$$900 Старый промпт аннотации',
            'Текст аннотации.',
            '',
            '$$901 Старый промпт валидации',
            'Текст валидации.',
        ].join('\n');

        expect(parsePrompt(text)).toEqual({
            annotation: '',
            validation: '',
        });
    });
});
