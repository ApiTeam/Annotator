import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {RouterProvider} from 'react-router'
import './index.css'

import {loadConfig} from './config';

const renderStartupError = (error: unknown) => {
    const root = document.getElementById('root');
    if (!root) {
        return;
    }
    const message = error instanceof Error ? error.message : String(error);
    root.innerHTML = '';
    root.style.padding = '2rem';
    root.style.fontFamily = 'system-ui, sans-serif';

    const title = document.createElement('h1');
    title.textContent = 'Не удалось запустить приложение';

    const text = document.createElement('p');
    text.textContent = `Не удалось получить настройки с сервера: ${message}. ` +
        'Проверьте, что бекенд запущен (npm run dev).';

    root.append(title, text);
    console.error('Ошибка запуска приложения:', error);
};

loadConfig()
    .then(async () => {
        const {router} = await import('./router.tsx');

        createRoot(document.getElementById('root')!).render(
            <StrictMode>
                <RouterProvider router={router}/>
            </StrictMode>,
        )
    })
    .catch(renderStartupError);
