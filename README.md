# Project Hub

Dashboard для управления проектами и задачами: React, Node.js/Express,
PostgreSQL.

- Клиент: http://localhost/ (порт 80)
- API: http://localhost:3000/api
- API через прокси клиента: http://localhost/api

## Требования

- Node.js 18+, npm 9+
- PostgreSQL 14+, `psql` в `PATH`
- Linux/macOS (на Windows — WSL)

## Установка

```bash
cd /var/www/html/npcProject
npm install
```

Создание базы (база наполняется тестовыми данными: 12 проектов, 31 задача):

```bash
psql -U postgres -f init-db.sql
```

> Повторный запуск удаляет существующие таблицы и данные.

Настройка окружения:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

В `server/.env` укажите данные PostgreSQL и `PORT=3000`, в `client/.env`
оставьте `PORT=80`. Для доступа по IP добавьте адрес в `CLIENT_ORIGIN`.

Разрешение порта 80:

```bash
sudo setcap cap_net_bind_service=+ep "$(readlink -f "$(command -v node)")"
```

## Запуск

```bash
npm run dev
```

Откройте **http://localhost/**. Остановка — `Ctrl+C`.

Проверка API:

```bash
curl http://localhost:3000/api/health
curl http://localhost/api/health
```
