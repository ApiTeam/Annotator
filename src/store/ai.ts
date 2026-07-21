import type {AppDoc} from "./document.ts";
import {DEEPSEEK_API_KEY, DEEPSEEK_API_URL, DEEPSEEK_MODEL} from "../config.ts";

export type TOptions = {
    maxIterations: number;
    delayMs: number;
    tile: string;
    log: (values: string[], type?: 'log' | 'err' | 'status' | 'warn') => void;
};
export type TMessage = { role: string, content: string };

export class AppAI {
    constructor(private docVeda: AppDoc, private docPrompt: AppDoc, readonly options: TOptions) {
    }

    private sleep = () => new Promise(resolve => setTimeout(resolve, this.options.delayMs));

    async callLLM(systemPrompt: string, messages: TMessage[]) {
        const response = await fetch(DEEPSEEK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
            },
            body: JSON.stringify({
                model: DEEPSEEK_MODEL,
                messages: [
                    {role: 'system', content: systemPrompt},
                    ...messages,
                ],
                temperature: 0.3,
            }),
        });

        if (!response.ok) {
            const body = await response.text();
            throw new Error(`DeepSeek API ${response.status}: ${body}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    async validation(prompt: string, doc: string, index: number) {
        this.options.log([`Валидация. Итерация: ${index}`], 'status');
        const res = await this.callLLM(
            prompt,
            [
                {role: 'assistant', content: `Документ:\n${doc}`},
                {
                    role: 'user',
                    content: `Проверь документ. Если все критерии соблюдены выведи только - OK. Если есть нарушения — перечисли их кратко по пунктам.`
                }
            ]
        ) || "";

        return res.trim();
    }

    async execute() {
        const [, name, text] = this.docVeda.parser();
        const [annotationPrompt, validationPrompt] = this.docPrompt.parser();

        const messages: TMessage[] = [{role: 'user', content: `${name}\r\n${text}`}];
        let result = '';
        let passed = false;

        for (let i = 1; i <= this.options.maxIterations; i++) {

            this.options.log([`Итерация ${i}: генерация аннотации`], 'status');
            result = await this.callLLM(validationPrompt, messages);
            this.options.log([`Аннотация ${i}`, result], 'log');

            await this.sleep();
            const resultValidate = await this.validation(annotationPrompt, result, i);

            if (resultValidate === "OK") {
                passed = true;
                break;
            }

            this.options.log([`Ошибки валидации. Итерация: ${i}`, resultValidate], 'err');

            if (i < this.options.maxIterations) {
                messages.push({role: 'assistant', content: result});
                messages.push({role: 'user', content: `Исправь ошибки. Отчет об ошибках:\n${resultValidate}`});
                await this.sleep();
            }
        }

        this.options.log([`Итоговая аннотация`, result], "log");
        //this.options.log(`## Doc аннотация\r\n${annotationDoc}`, "log");

        if (!passed) {
            this.options.log(['[WARN] Аннотация не прошла валидацию после 3 итераций']);
            throw new Error('[WARN] Аннотация не прошла валидацию после 3 итераций')
        }
        return result;
    }
}