import {beforeEach, describe, expect, it} from 'vitest';
import {TASK_STATUSES, taskStatusStore} from './taskStatus.ts';

describe('TaskStatusStore.calcStatus', () => {
    beforeEach(() => {
        taskStatusStore.setStatus(TASK_STATUSES.IDLE_ALL);
    });

    it('IDLE_ALL, когда нет ни документов, ни инструкций', () => {
        taskStatusStore.calcStatus(0, 0);

        expect(taskStatusStore.status).toBe(TASK_STATUSES.IDLE_ALL);
    });

    it('IDLE_PROMPT, когда есть документы, но нет инструкций', () => {
        taskStatusStore.calcStatus(2, 0);

        expect(taskStatusStore.status).toBe(TASK_STATUSES.IDLE_PROMPT);
    });

    it('IDLE_DOC, когда есть инструкции, но нет документов', () => {
        taskStatusStore.calcStatus(0, 1);

        expect(taskStatusStore.status).toBe(TASK_STATUSES.IDLE_DOC);
    });

    it('READY, когда открыты и документ, и инструкция', () => {
        taskStatusStore.calcStatus(1, 1);

        expect(taskStatusStore.status).toBe(TASK_STATUSES.READY);
        expect(taskStatusStore.isReady).toBe(true);
    });

    it('setStatus переключает статус выполнения', () => {
        taskStatusStore.setStatus(TASK_STATUSES.RUNNING);
        expect(taskStatusStore.isRunning).toBe(true);

        taskStatusStore.setStatus(TASK_STATUSES.DONE);
        expect(taskStatusStore.isDone).toBe(true);

        taskStatusStore.setStatus(TASK_STATUSES.FAILED);
        expect(taskStatusStore.isFailed).toBe(true);
    });
});
