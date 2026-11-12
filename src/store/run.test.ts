import {describe, expect, it} from 'vitest';
import {Run, RunsStore} from './run.ts';
import {AppDoc} from './document.ts';

const makeDoc = (name: string) => {
    const doc = new AppDoc({acceptText: '.txt'});
    doc.setFile(new File([''], name));
    return doc;
};

describe('Run', () => {
    it('создаётся в статусе running без результата', () => {
        const run = new Run('act.txt', 'instruction.md');

        expect(run.status).toBe('running');
        expect(run.annotation).toBe('');
        expect(run.error).toBe('');
        expect(run.logs).toEqual([]);
        expect(run.finishedAt).toBeUndefined();
    });

    it('addLog добавляет записи с уникальными идентификаторами', () => {
        const run = new Run('act.txt', 'instruction.md');
        run.addLog('status', 'старт');
        run.addLog('err', 'ошибка');

        expect(run.logs).toHaveLength(2);
        expect(run.logs[0]).toMatchObject({kind: 'status', text: 'старт'});
        expect(new Set(run.logs.map(entry => entry.id)).size).toBe(2);
    });

    it('complete сохраняет аннотацию и завершает прогон', () => {
        const run = new Run('act.txt', 'instruction.md');
        run.complete('готовая аннотация');

        expect(run.status).toBe('done');
        expect(run.annotation).toBe('готовая аннотация');
        expect(run.error).toBe('');
        expect(run.finishedAt).toBeInstanceOf(Date);
        expect(run.durationMs).toBeGreaterThanOrEqual(0);
    });

    it('fail сохраняет ошибку и последний вариант аннотации', () => {
        const run = new Run('act.txt', 'instruction.md');
        run.fail('не прошла валидацию', 'черновик');

        expect(run.status).toBe('failed');
        expect(run.error).toBe('не прошла валидацию');
        expect(run.annotation).toBe('черновик');
        expect(run.finishedAt).toBeInstanceOf(Date);
    });

    it('fail без аннотации не затирает уже сохранённую', () => {
        const run = new Run('act.txt', 'instruction.md');
        run.complete('аннотация');
        run.fail('сеть недоступна');

        expect(run.annotation).toBe('аннотация');
    });

    it('suggestedFileName убирает расширение и недопустимые символы', () => {
        expect(new Run('Закон N 2-З.txt', 'prompt.md').suggestedFileName)
            .toBe('Закон N 2-З_аннотация.txt');
        expect(new Run('a/b:c.txt', 'prompt.md').suggestedFileName)
            .toBe('a_b_c_аннотация.txt');
        expect(new Run('.txt', 'prompt.md').suggestedFileName)
            .toBe('документ_аннотация.txt');
    });

    it('abort отменяет сигнал прогона', () => {
        const run = new Run('act.txt', 'instruction.md');

        expect(run.signal.aborted).toBe(false);
        run.abort();
        expect(run.signal.aborted).toBe(true);
    });
});

describe('RunsStore', () => {
    it('start создаёт активный прогон и ставит его первым в списке', () => {
        const store = new RunsStore();
        const doc = makeDoc('act.txt');
        const prompt = makeDoc('instruction.md');

        const run = store.start(doc, prompt);

        expect(store.items).toEqual([run]);
        expect(store.active).toBe(run);
        expect(run.docName).toBe('act.txt');
        expect(run.promptName).toBe('instruction.md');

        const second = store.start(makeDoc('other.txt'), prompt);

        expect(store.items).toEqual([second, run]);
        expect(store.active).toBe(second);
    });

    it('start сохраняет оценку размера документа', () => {
        const store = new RunsStore();
        const doc = makeDoc('act.txt');
        doc.setText(' 123456 ');

        const run = store.start(doc, makeDoc('prompt.md'));

        expect(run.documentSize).toEqual({characters: 6, tokens: 2});
    });

    it('setActive переключает прогон по идентификатору', () => {
        const store = new RunsStore();
        const first = store.start(makeDoc('one.txt'), makeDoc('prompt.md'));
        store.start(makeDoc('two.txt'), makeDoc('prompt.md'));

        store.setActive(first.runId);

        expect(store.active).toBe(first);
    });

    it('setActive игнорирует неизвестный идентификатор', () => {
        const store = new RunsStore();
        const run = store.start(makeDoc('one.txt'), makeDoc('prompt.md'));

        store.setActive('unknown');

        expect(store.active).toBe(run);
    });
});
