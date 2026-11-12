import {config, envPath} from './config.js';

export type ChatRole = 'system' | 'user' | 'assistant';

export type ChatMessage = {
    role: ChatRole;
    content: string;
};

type ChatResponse = {
    choices?: Array<{message?: {content?: string}}>;
};

/** Ошибка, которую можно безопасно вернуть клиенту вместе со статусом. */
export class ProxyError extends Error {
    constructor(message: string, readonly status: number) {
        super(message);
        this.name = 'ProxyError';
    }
}

/**
 * Один запрос к DeepSeek от имени браузера. Ключ и модель берутся из конфигурации
 * сервера; клиентский AbortSignal прерывает и запрос к API.
 */
export async function requestChat(
    systemPrompt: string,
    messages: ChatMessage[],
    clientSignal: AbortSignal,
): Promise<string> {
    if (!config.deepseekApiKey) {
        throw new ProxyError(
            `На сервере не задан DEEPSEEK_API_KEY. Проверьте ${envPath} и перезапустите сервер.`,
            503,
        );
    }

    const controller = new AbortController();
    const abort = () => controller.abort(clientSignal.reason);

    if (clientSignal.aborted) {
        abort();
    } else {
        clientSignal.addEventListener('abort', abort, {once: true});
    }

    const timer = setTimeout(
        () => controller.abort(new DOMException('Таймаут запроса к DeepSeek', 'TimeoutError')),
        config.requestTimeoutMs,
    );

    try {
        const response = await fetch(config.deepseekApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.deepseekApiKey}`,
            },
            body: JSON.stringify({
                model: config.deepseekModel,
                messages: [
                    {role: 'system', content: systemPrompt},
                    ...messages,
                ],
                temperature: 0.3,
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            const body = (await response.text()).slice(0, 1000);
            throw new ProxyError(`DeepSeek API ${response.status}: ${body}`, 502);
        }

        const data = await response.json() as ChatResponse;
        return data.choices?.[0]?.message?.content ?? '';
    } catch (error) {
        if (error instanceof ProxyError) {
            throw error;
        }
        if (clientSignal.aborted) {
            throw new ProxyError('Запрос отменён клиентом', 499);
        }
        if (controller.signal.aborted) {
            throw new ProxyError(
                `Превышено время ожидания ответа DeepSeek (${Math.round(config.requestTimeoutMs / 1000)} с)`,
                504,
            );
        }

        const cause = error instanceof Error && typeof error.cause === 'object' && error.cause !== null
            ? error.cause as {code?: string; message?: string}
            : {};
        const message = error instanceof Error ? error.message : String(error);

        const tlsCodes = new Set([
            'SELF_SIGNED_CERT_IN_CHAIN',
            'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
            'DEPTH_ZERO_SELF_SIGNED_CERT',
            'CERT_HAS_EXPIRED',
            'ERR_TLS_CERT_ALTNAME_INVALID',
        ]);

        if (cause.code && tlsCodes.has(cause.code)) {
            throw new ProxyError(
                `Не удалось проверить TLS-сертификат DeepSeek (${cause.code}). Похоже на корпоративный ` +
                'прокси: запустите сервер через npm run dev/start (добавляет --use-system-ca) ' +
                'или задайте NODE_EXTRA_CA_CERTS в окружении перед запуском.',
                502,
            );
        }

        const details = cause.code ? ` (${cause.code})` : '';
        throw new ProxyError(`Не удалось обратиться к DeepSeek: ${message}${details}`, 502);
    } finally {
        clearTimeout(timer);
        clientSignal.removeEventListener('abort', abort);
    }
}
