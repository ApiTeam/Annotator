import {isRouteErrorResponse, useRouteError} from 'react-router';

/**
 * Запасной экран вместо стандартной английской страницы React Router.
 * Чаще всего removeChild/insertBefore возникают из-за расширений браузера
 * (переводчики, менеджеры паролей), которые меняют DOM под React.
 */
export const RouteError = () => {
    const error = useRouteError();

    const details = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
            ? error.message
            : String(error);

    return (
        <div
            className="container py-5"
            style={{minHeight: '100vh', overflowY: 'auto'}}
        >
            <h1 className="h3 mb-3">Не удалось отобразить страницу</h1>

            <p className="text-body-secondary">
                Приложение столкнулось с ошибкой интерфейса. Открытые вкладки и результаты
                прогонов хранятся только в памяти, поэтому после перезагрузки их придётся
                загрузить заново.
            </p>

            <div className="alert alert-danger" role="alert">
                <div className="fw-semibold mb-1">Техническая информация</div>
                <div
                    className="small"
                    style={{whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}
                >
                    {details}
                </div>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-4">
                <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => window.location.reload()}
                >
                    Перезагрузить
                </button>
                <a className="btn btn-outline-dark" href="/">На главную</a>
            </div>

            <p className="text-body-secondary small mb-0">
                Если ошибка повторяется, попробуйте отключить расширения браузера —
                особенно переводчики страниц и менеджеры паролей.
            </p>
        </div>
    );
};
