import {nanoid} from "nanoid";
import {action, computed, makeObservable, observable} from "mobx";
import type {AppDoc} from "./document.ts";
import {measureDocument, type DocumentSize} from "./documentSize.ts";

export type RunStatus = 'running' | 'done' | 'failed';
export type RunLogKind = 'status' | 'log' | 'err' | 'warn';

export type RunLogEntry = {
    readonly id: string;
    readonly kind: RunLogKind;
    readonly text: string;
    readonly time: Date;
};

/**
 * Один прогон «документ + инструкция»: собственный статус, журнал шагов,
 * итоговая аннотация и ошибка. Не зависит от вкладок и не подменяется AppDoc.
 */
export class Run {
    readonly runId = nanoid().toUpperCase();
    readonly docName: string;
    readonly promptName: string;
    readonly documentSize: DocumentSize;
    readonly startedAt = new Date();
    private readonly abortController = new AbortController();

    status: RunStatus = 'running';
    logs: RunLogEntry[] = [];
    annotation = '';
    error = '';
    finishedAt?: Date;

    constructor(docName: string, promptName: string, documentSize: DocumentSize = {characters: 0, tokens: 0}) {
        this.docName = docName;
        this.promptName = promptName;
        this.documentSize = documentSize;
        makeObservable(this, {
            status: observable,
            logs: observable,
            annotation: observable,
            error: observable,
            finishedAt: observable,
            durationMs: computed,
            addLog: action,
            complete: action,
            fail: action,
        });
    }

    get durationMs() {
        const end = this.finishedAt ?? this.startedAt;
        return end.getTime() - this.startedAt.getTime();
    }

    get signal(): AbortSignal {
        return this.abortController.signal;
    }

    abort() {
        this.abortController.abort();
    }

    get suggestedFileName() {
        const base = this.docName
            .replace(/\.[^.]+$/, '')
            .replace(/[\\/:*?"<>|]/g, '_')
            .trim();
        return `${base || 'документ'}_аннотация.txt`;
    }

    addLog(kind: RunLogKind, text: string) {
        this.logs.push({id: nanoid(8), kind, text, time: new Date()});
    }

    complete(annotation: string) {
        this.annotation = annotation;
        this.error = '';
        this.status = 'done';
        this.finishedAt = new Date();
    }

    fail(error: string, annotation = '') {
        if (annotation) {
            this.annotation = annotation;
        }
        this.error = error;
        this.status = 'failed';
        this.finishedAt = new Date();
    }
}

const MAX_RUNS = 20;

export class RunsStore {
    items: Run[] = [];
    active?: Run;

    constructor() {
        makeObservable(this, {
            items: observable,
            active: observable,
            start: action,
            setActive: action,
        });
    }

    start(doc: AppDoc, prompt: AppDoc): Run {
        const run = new Run(doc.name, prompt.name, measureDocument(doc.text));
        this.items = [run, ...this.items].slice(0, MAX_RUNS);
        this.active = run;
        return run;
    }

    setActive(runId: string) {
        const run = this.items.find(item => item.runId === runId);
        if (run) {
            this.active = run;
        }
    }
}
