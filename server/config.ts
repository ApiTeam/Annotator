import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * .env всегда ищется в корне проекта (рядом с package.json), а не в текущей
 * рабочей директории: npm start / tsx можно запустить из любого места.
 * В исходниках это server/../.env, в сборке — server-dist/../.env.
 */
export const envPath = path.resolve(currentDir, '..', '.env');
export const envFound = existsSync(envPath);

if (envFound) {
    try {
        process.loadEnvFile(envPath);
    } catch (error) {
        console.warn(`[server] Не удалось прочитать ${envPath}:`, error);
    }
}

const toPositiveInt = (value: string | undefined, fallback: number): number => {
    if (!value) {
        return fallback;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : fallback;
};

/**
 * Настройки сервера. Секреты (ключ, URL и модель DeepSeek) остаются здесь
 * и никогда не отдаются браузеру.
 */
export const config = {
    host: process.env.HOST ?? '127.0.0.1',
    port: toPositiveInt(process.env.PORT, 3001),
    deepseekApiKey: process.env.DEEPSEEK_API_KEY ?? '',
    deepseekApiUrl: process.env.DEEPSEEK_API_URL ?? 'https://api.deepseek.com/chat/completions',
    deepseekModel: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
    iterationsCount: toPositiveInt(process.env.ITERATIONS_COUNT, 3),
    iterationsDelayMs: toPositiveInt(process.env.ITERATIONS_DELAY_MS, 2000),
    requestTimeoutMs: toPositiveInt(process.env.REQUEST_TIMEOUT_MS, 120_000),
    maxDocumentChars: toPositiveInt(process.env.MAX_DOCUMENT_CHARS, 100_000),
} as const;
