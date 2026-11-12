import type {AppDoc} from "./document.ts";
import type {Run} from "./run.ts";
import { getConfig } from '../config.ts';
import { taskStatusStore, TASK_STATUSES } from './taskStatus.ts';
import { PROMPT_HEADINGS, parsePrompt } from './prompt.ts';
import { isValidationPassed } from './verdict.ts';
import { exceedsDocumentLimit, formatDocumentSize, measureDocument } from './documentSize.ts';

const {
    ITERATIONS_DELAY_MS,
    ITERATIONS_COUNT,
    REQUEST_TIMEOUT_MS,
    MAX_DOCUMENT_CHARS,
} = getConfig();

export type TMessage = { role: string, content: string };

type ChatResponse = {
    content?: string;
};

const STOPPED_MESSAGE = 'Прогон остановлен пользователем';

export class AppAI {
    constructor(private docSource: AppDoc, private docPrompt: AppDoc, private run: Run) {
    }

    private sleep(): Promise<void> {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.run.signal.removeEventListener('abort', onAbort);
                resolve();
            }, ITERATIONS_DELAY_MS);

            const onAbort = () => {
                clearTimeout(timer);
                reject(new Error(STOPPED_MESSAGE));
            };

            if (this.run.signal.aborted) {
                onAbort();
                return;
            }
            this.run.signal.addEventListener('abort', onAbort, {once: true});
        });
    }

    async callLLM(systemPrompt: string, messages: TMessage[]): Promise<string> {
        const controller = new AbortController();
        const abort = () => controller.abort(this.run.signal.reason);

        if (this.run.signal.aborted) {
            abort();
        } else {
            this.run.signal.addEventListener('abort', abort, {once: true});
        }

        const timer = setTimeout(
            () => controller.abort(new DOMException('Таймаут запроса к API', 'TimeoutError')),
            REQUEST_TIMEOUT_MS,
        );

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    systemPrompt,
                    messages,
                }),
                signal: controller.signal,
            });

            if (!response.ok) {
                let message = `Ошибка прокси: ${response.status}`;
                try {
                    const payload = await response.json() as {error?: string};
                    if (payload.error) {
                        message = payload.error;
                    }
                } catch {
                    // тело ответа не JSON — оставляем статус
                }
                throw new Error(message);
            }

            const data = await response.json() as ChatResponse;
            return data.content ?? '';
        } catch (err) {
            if (this.run.signal.aborted) {
                throw new Error(STOPPED_MESSAGE, {cause: err});
            }
            if (controller.signal.aborted) {
                throw new Error(
                    `Превышено время ожидания ответа API (${Math.round(REQUEST_TIMEOUT_MS / 1000)} с)`,
                    {cause: err},
                );
            }
            throw err;
        } finally {
            clearTimeout(timer);
            this.run.signal.removeEventListener('abort', abort);
        }
    }

    async validation(prompt: string, annotation: string, index: number) {
        this.run.addLog('status', `Валидация. Итерация: ${index}`);
        const res = await this.callLLM(
            prompt,
            [{
                role: 'user',
                content: [
                    'Ниже — аннотация, которую нужно проверить.',
                    '',
                    annotation,
                    '',
                    'Проверь аннотацию по критериям. Если все критерии соблюдены — ответь ровно OK, ' +
                    'не перечисляй критерии и не добавляй пояснений (без markdown и кавычек). ' +
                    'Если есть нарушения — перечисли их кратко по пунктам.',
                ].join('\n'),
            }],
        );

        return res.trim();
    }

    async execute(): Promise<Run> {
        taskStatusStore.setStatus(TASK_STATUSES.RUNNING);

        try {
            const text = this.docSource.text;
            const size = measureDocument(text);
            this.run.addLog('status', `Документ: ${formatDocumentSize(size)}`);

            if (exceedsDocumentLimit(size, MAX_DOCUMENT_CHARS)) {
                throw new Error(
                    `Документ слишком большой: ${formatDocumentSize(size)}. ` +
                    `Лимит — ${MAX_DOCUMENT_CHARS.toLocaleString('ru-RU')} символов; разбейте документ на части.`
                );
            }

            const {annotation: annotationPrompt, validation: validationPrompt} = parsePrompt(this.docPrompt.text);

            if (!annotationPrompt || !validationPrompt) {
                throw new Error(
                    `Инструкция должна содержать два раздела: «${PROMPT_HEADINGS.annotation}» ` +
                    `и «${PROMPT_HEADINGS.validation}».`
                );
            }

            const messages: TMessage[] = [{role: 'user', content: text}];
            let result = '';
            let passed = false;

            for (let i = 1; i <= ITERATIONS_COUNT; i++) {
                this.run.addLog('status', `Итерация ${i}: генерация аннотации`);
                result = await this.callLLM(annotationPrompt, messages);
                this.run.addLog('log', `Аннотация, итерация ${i}:\n${result}`);

                await this.sleep();
                const report = await this.validation(validationPrompt, result, i);

                if (isValidationPassed(report)) {
                    this.run.addLog('log', `Валидация пройдена (итерация ${i})`);
                    passed = true;
                    break;
                }

                this.run.addLog('err', `Ошибки валидации, итерация ${i}:\n${report}`);

                if (i < ITERATIONS_COUNT) {
                    messages.push({role: 'assistant', content: result});
                    messages.push({role: 'user', content: `Исправь ошибки. Отчет об ошибках:\n${report}`});
                    await this.sleep();
                }
            }

            if (passed) {
                this.run.complete(result);
                return this.run;
            }

            const error = `Аннотация не прошла валидацию после ${ITERATIONS_COUNT} итераций`;
            this.run.addLog('warn', error);
            this.run.fail(error, result);
            return this.run;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            this.run.addLog('err', message);
            this.run.fail(message);
            if (!this.run.signal.aborted) {
                console.error('Ошибка выполнения прогона:', err);
            }
            return this.run;
        } finally {
            if (this.run.status === 'running') {
                this.run.fail('Прогон завершился без результата');
            }
            taskStatusStore.setStatus(
                this.run.status === 'done' ? TASK_STATUSES.DONE : TASK_STATUSES.FAILED
            );
            this.run.addLog('status', `Завершено за ${(this.run.durationMs / 1000).toFixed(1)} с`);
        }
    }
}
