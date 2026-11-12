import {Router} from 'express';
import {config} from './config.js';
import {ProxyError, requestChat, type ChatMessage, type ChatRole} from './deepseek.js';

const MAX_MESSAGES = 20;
const MAX_PROMPT_CHARS = 100_000;
const MAX_MESSAGE_CHARS = 200_000;
const MAX_TOTAL_CHARS = 400_000;

type ChatRequestBody = {
    systemPrompt?: unknown;
    messages?: unknown;
};

type ParsedChatRequest = {
    systemPrompt: string;
    messages: ChatMessage[];
};

type ParseResult =
    | {ok: true; value: ParsedChatRequest}
    | {ok: false; error: string};

const isChatRole = (role: string): role is ChatRole =>
    role === 'system' || role === 'user' || role === 'assistant';

const parseChatRequest = (body: unknown): ParseResult => {
    if (typeof body !== 'object' || body === null) {
        return {ok: false, error: 'Ожидается JSON-объект'};
    }

    const {systemPrompt, messages} = body as ChatRequestBody;

    if (typeof systemPrompt !== 'string' || systemPrompt.trim().length === 0) {
        return {ok: false, error: 'Поле systemPrompt должно быть непустой строкой'};
    }
    if (systemPrompt.length > MAX_PROMPT_CHARS) {
        return {ok: false, error: `systemPrompt длиннее ${MAX_PROMPT_CHARS} символов`};
    }
    if (!Array.isArray(messages) || messages.length === 0) {
        return {ok: false, error: 'Поле messages должно быть непустым массивом'};
    }
    if (messages.length > MAX_MESSAGES) {
        return {ok: false, error: `Слишком много сообщений: максимум ${MAX_MESSAGES}`};
    }

    let totalChars = systemPrompt.length;
    const parsedMessages: ChatMessage[] = [];

    for (const item of messages) {
        if (typeof item !== 'object' || item === null) {
            return {ok: false, error: 'Каждое сообщение должно быть объектом'};
        }
        const {role, content} = item as {role?: unknown; content?: unknown};

        if (typeof role !== 'string' || !isChatRole(role)) {
            return {ok: false, error: 'role должен быть system, user или assistant'};
        }
        if (typeof content !== 'string') {
            return {ok: false, error: 'content сообщения должен быть строкой'};
        }
        if (content.length > MAX_MESSAGE_CHARS) {
            return {ok: false, error: `Сообщение длиннее ${MAX_MESSAGE_CHARS} символов`};
        }

        totalChars += content.length;
        if (totalChars > MAX_TOTAL_CHARS) {
            return {ok: false, error: `Суммарный размер запроса больше ${MAX_TOTAL_CHARS} символов`};
        }

        parsedMessages.push({role, content});
    }

    return {
        ok: true,
        value: {
            systemPrompt,
            messages: parsedMessages,
        },
    };
};

export const api = Router();

/** Публичные настройки, которые нужны клиенту. Секретов здесь нет. */
api.get('/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
        ITERATIONS_COUNT: config.iterationsCount,
        ITERATIONS_DELAY_MS: config.iterationsDelayMs,
        MAX_DOCUMENT_CHARS: config.maxDocumentChars,
        REQUEST_TIMEOUT_MS: config.requestTimeoutMs,
    });
});

/** Диагностика без раскрытия ключа: настроен ли он на сервере. */
api.get('/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
        ok: true,
        keyConfigured: config.deepseekApiKey.length > 0,
    });
});

api.post('/chat', async (req, res) => {
    const parsed = parseChatRequest(req.body);

    if (!parsed.ok) {
        res.status(400).json({error: parsed.error});
        return;
    }

    const controller = new AbortController();
    const onClose = () => {
        if (!res.writableEnded) {
            controller.abort();
        }
    };
    res.on('close', onClose);

    try {
        const content = await requestChat(
            parsed.value.systemPrompt,
            parsed.value.messages,
            controller.signal,
        );
        res.json({content});
    } catch (error) {
        if (res.writableEnded || res.destroyed) {
            return;
        }
        const status = error instanceof ProxyError ? error.status : 502;
        const message = error instanceof Error ? error.message : 'Ошибка прокси';
        res.status(status).json({error: message});
    } finally {
        res.off('close', onClose);
    }
});

api.use((req, res) => {
    res.status(404).json({error: `Не найдено: ${req.method} ${req.originalUrl}`});
});
