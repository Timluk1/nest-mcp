# Task MCP

MCP-сервер на NestJS создаёт задачи и ищет их по UUID. Задачи хранятся в MongoDB.

## Локальный запуск

Понадобятся Node.js 24, npm и Docker Compose. Выполните в PowerShell из корня проекта.

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker pull mongo:7
docker compose up -d --wait
npm run start:dev
```

Compose использует локальный образ MongoDB. Если образ уже скачан, шаг `docker pull` можно пропустить.
Для подключения к существующей MongoDB укажите `MONGODB_URI` в `.env` и пропустите обе команды Docker.
При смене папки проекта сохраните прежнее имя проекта Compose в `COMPOSE_PROJECT_NAME` и прежний URI, чтобы продолжить работу с теми же данными.

## Подключение клиента

Добавьте сервер `task-mcp` в MCP-клиент. Выберите транспорт Streamable HTTP и укажите `http://localhost:3000/mcp`.
Если задали другой `PORT` в `.env`, замените порт в адресе.

- «Создай задачу изучить MCP» вызывает `createTask` с обязательным названием `title` и необязательным описанием `description`. Сохраните UUID из ответа. Повторный вызов создаст отдельную задачу.
- «Покажи задачу по UUID …» вызывает `getTaskByUuid` с параметром `uuid`. Ответ содержит название, описание и признак выполнения `completed`.

## Проверки

```powershell
npm run lint
npm test -- --runInBand
npm run test:e2e
npm run build
```

Команда `lint` автоматически исправляет часть замечаний. Тесты используют подмену MongoDB.
