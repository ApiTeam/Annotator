import express, {type ErrorRequestHandler} from 'express';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {api} from './api.js';
import {config, envFound, envPath} from './config.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(currentDir, '..', 'dist');

const app = express();
app.disable('x-powered-by');

app.use(express.json({limit: '10mb'}));
app.use('/api', api);

/**
 * В production этот же сервер раздаёт собранный frontend из dist/
 * и отдаёт index.html для клиентских маршрутов React Router.
 */
if (existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
        if (req.path.startsWith('/api')) {
            next();
            return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
    });
}

const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (error instanceof SyntaxError && 'body' in error) {
        res.status(400).json({error: 'Некорректный JSON в запросе'});
        return;
    }
    console.error('[server] Ошибка:', req.method, req.url, error);
    res.status(500).json({error: 'Внутренняя ошибка сервера'});
};
app.use(errorHandler);

if (!config.deepseekApiKey) {
    console.warn(
        `[server] DEEPSEEK_API_KEY не задан. Проверьте ${envPath} и перезапустите сервер: ` +
        '/api/chat будет отвечать 503.'
    );
}

const server = app.listen(config.port, config.host, () => {
    console.log(`[server] http://${config.host}:${config.port}`);
    console.log(`[server] .env: ${envPath} (${envFound ? 'найден' : 'не найден'})`);
    if (config.deepseekApiKey) {
        console.log(`[server] DEEPSEEK_API_KEY: задан (${config.deepseekApiKey.length} символов)`);
    }
    console.log(`[server] модель: ${config.deepseekModel}, итераций: ${config.iterationsCount}`);
});

const shutdown = () => {
    server.close(() => process.exit(0));
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
