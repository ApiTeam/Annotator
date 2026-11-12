import {describe, expect, it} from 'vitest';
import {AppDoc} from './document.ts';

const makeDoc = (fileName = 'law.txt') => {
    const doc = new AppDoc({acceptText: '.txt'});
    doc.setFile(new File([''], fileName));
    return doc;
};

describe('AppDoc.type', () => {
    it('txt — документ', () => {
        expect(makeDoc('act.txt').type).toBe('document');
    });

    it('md — инструкция (prompt)', () => {
        expect(makeDoc('instruction.md').type).toBe('prompt');
    });

    it('неизвестное расширение — none', () => {
        expect(makeDoc('data.json').type).toBe('none');
    });

    it('без файла использует имя документ_*.txt и тип document', () => {
        const doc = new AppDoc({acceptText: '.txt'});

        expect(doc.name).toMatch(/^документ_.*\.txt$/);
        expect(doc.type).toBe('document');
    });

    it('черновик с заданным именем открывается для редактирования', () => {
        const doc = new AppDoc({acceptText: '.txt', name: 'Документ 1.txt', editable: true});

        expect(doc.name).toBe('Документ 1.txt');
        expect(doc.type).toBe('document');
        expect(doc.editable).toBe(true);
    });

    it('загруженный файл по умолчанию не редактируется', () => {
        expect(makeDoc().editable).toBe(false);
    });
});
