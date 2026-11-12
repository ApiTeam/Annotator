# Деплой на Ubuntu 24.04 + nginx

Схема:

```
Интернет → nginx :80/:443 → статика /opt/annotator/dist
                          → /api/ → Express 127.0.0.1:3001 → DeepSeek
```

Express-сервер и nginx работают на одной машине. Наружу открыты только 80/443,
API слушает localhost. Ключ DeepSeek хранится в `/opt/annotator/.env` и в браузер не попадает.

Перед началом направьте A-запись домена на IP сервера (и AAAA, если используете IPv6).

Готовые конфиги лежат в репозитории:

- [deploy/annotator.service](../deploy/annotator.service) — systemd-юнит;
- [deploy/nginx.conf](../deploy/nginx.conf) — server-блок nginx.

## 1. Подготовка сервера

Нужен Node.js **22.15+** (из-за `--use-system-ca`) и nginx.

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx git curl

# Node.js 22 из NodeSource
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

node -v   # должно быть >= 22.15
npm -v
nginx -v
```

Создайте пользователя приложения и каталог:

```bash
sudo useradd --create-home --shell /bin/bash annotator
sudo mkdir -p /opt/annotator
sudo chown annotator:annotator /opt/annotator
```

## 2. Код и настройки

Вариант через git:

```bash
sudo -u annotator -H git clone <URL-РЕПОЗИТОРИЯ> /opt/annotator
```

Если каталог уже существует и пуст, клонирование в него сработает. Альтернатива —
загрузить архив/rsync с локальной машины, исключив `node_modules`, `dist`, `server-dist`:

```bash
rsync -av --exclude .git --exclude .env \
  --exclude node_modules --exclude dist --exclude server-dist \
  ./ annotator@server:/opt/annotator/
```

Создайте `.env` в **корне проекта** (рядом с `package.json`):

```bash
sudo -u annotator -H nano /opt/annotator/.env
```

```dotenv
DEEPSEEK_API_KEY=sk-...
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-chat

ITERATIONS_COUNT=3
ITERATIONS_DELAY_MS=2000
REQUEST_TIMEOUT_MS=120000
MAX_DOCUMENT_CHARS=100000

# API доступен только локально, снаружи — через nginx
HOST=127.0.0.1
PORT=3001
```

Закройте файл от посторонних:

```bash
sudo chmod 600 /opt/annotator/.env
sudo chown annotator:annotator /opt/annotator/.env
```

## 3. Сборка

```bash
sudo -u annotator -H bash -c 'cd /opt/annotator && npm ci && npm run build'
```

Команда создаёт:

- `dist/` — frontend (его отдаёт nginx);
- `server-dist/` — скомпилированный Express-сервер.

Проверьте, что файлы на месте:

```bash
ls /opt/annotator/dist/index.html /opt/annotator/server-dist/index.js
```

После сборки можно удалить dev-зависимости (Vite, TypeScript нужны только для сборки):

```bash
sudo -u annotator -H bash -c 'cd /opt/annotator && npm prune --omit=dev'
```

При следующем обновлении снова выполните `npm ci` — dev-зависимости вернутся.

## 4. systemd

```bash
sudo cp /opt/annotator/deploy/annotator.service /etc/systemd/system/annotator.service
sudo systemctl daemon-reload
sudo systemctl enable --now annotator
sudo systemctl status annotator --no-pager
```

Проверьте путь к Node: если `command -v node` вернул не `/usr/bin/node`, поправьте
`ExecStart` в `/etc/systemd/system/annotator.service`.

Локальная проверка API:

```bash
curl http://127.0.0.1:3001/api/health
# {"ok":true,"keyConfigured":true}
```

Если `keyConfigured:false` — см. раздел «Типовые проблемы».

Логи:

```bash
journalctl -u annotator -f
```

## 5. nginx

Скопируйте конфиг и замените домен:

```bash
sudo cp /opt/annotator/deploy/nginx.conf /etc/nginx/sites-available/annotator
sudo sed -i 's/annotator.example.com/your.domain/g' /etc/nginx/sites-available/annotator
sudo ln -s /etc/nginx/sites-available/annotator /etc/nginx/sites-enabled/annotator
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

nginx должен читать собранную статику:

```bash
sudo chmod 755 /opt/annotator
sudo chmod -R o+rX /opt/annotator/dist
sudo -u www-data head -n 1 /opt/annotator/dist/index.html
```

Конфиг:

- `location /` — `try_files $uri $uri/ /index.html` (SPA-маршруты React Router);
- `location /api/` — прокси на `127.0.0.1:3001`;
- `proxy_read_timeout 180s` — больше, чем `REQUEST_TIMEOUT_MS=120000`;
- `client_max_body_size 12m` — с запасом к лимиту Express (10 МБ).

## 6. HTTPS и firewall

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ваш.домен
```

Certbot сам добавит 443-й server-блок и редирект с HTTP. Firewall:

```bash
sudo apt install -y ufw
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

Порт 3001 наружу не открывайте — он должен быть доступен только с localhost.

## 7. Проверка

```bash
curl -I https://ваш.домен/
curl https://ваш.домен/api/health
# {"ok":true,"keyConfigured":true}
```

В браузере откройте `https://ваш.домен/`, загрузите инструкцию и документ,
запустите обработку.

## 8. Обновление версии

```bash
sudo -u annotator -H bash -c '
  cd /opt/annotator &&
  git pull --ff-only &&
  npm ci &&
  npm run build &&
  npm prune --omit=dev
'
sudo systemctl restart annotator
```

После правки `.env` сервер тоже нужно перезапустить:

```bash
sudo systemctl restart annotator
```

## 9. Типовые проблемы

### nginx отдаёт 502 Bad Gateway

Сервер не запущен или слушает не тот порт:

```bash
sudo systemctl status annotator --no-pager
sudo journalctl -u annotator -n 100 --no-pager
ss -ltnp | grep 3001
curl http://127.0.0.1:3001/api/health
```

Проверьте `HOST`/`PORT` в `.env` и `proxy_pass` в nginx.

### `/api/health` возвращает `keyConfigured:false`

- `.env` лежит не в `/opt/annotator/.env`, а, например, в `server/` или `dist/`;
- ключ пустой или строка повреждена;
- сервер не перезапущен после правки `.env`.

В логе при старте server печатает путь к `.env` и найден ли файл.

### Ошибка DeepSeek: `SELF_SIGNED_CERT_IN_CHAIN` / `UNABLE_TO_VERIFY_LEAF_SIGNATURE`

Сервер не доверяет TLS-сертификату корпоративного прокси. Node запускается с
`--use-system-ca`, поэтому достаточно установить корневой сертификат в системное
хранилище Ubuntu:

```bash
sudo cp corporate-root.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
sudo systemctl restart annotator
```

Альтернатива — задать `NODE_EXTRA_CA_CERTS` в systemd-юните:

```ini
Environment=NODE_EXTRA_CA_CERTS=/opt/annotator/certs/corporate-root.pem
```

(в `.env` эту переменную класть бесполезно: Node читает её до загрузки `.env`).

Если сервер выходит в интернет только через **явный HTTP-прокси**, стандартный
`fetch` в Node его не использует — нужен отдельный прокси-агент или переменная
`NODE_USE_ENV_PROXY` на новых версиях Node. Сначала проверьте доступность
`https://api.deepseek.com` с сервера.

### 413 Request Entity Too Large

Увеличьте `client_max_body_size` в nginx; лимит Express — 10 МБ.

### 504 Gateway Timeout

Увеличьте `proxy_read_timeout`/`proxy_send_timeout` в nginx. Они должны быть больше
`REQUEST_TIMEOUT_MS` из `.env` (по умолчанию 120 секунд).

### Сборка падает по памяти на маленьком VPS

```bash
sudo -u annotator -H bash -c 'cd /opt/annotator && NODE_OPTIONS=--max-old-space-size=2048 npm run build'
```
