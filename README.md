# Менеджер задач (JS)

[![hexlet-check](https://github.com/DrMetr/backend-project-6/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/DrMetr/backend-project-6/actions)

На практике узнаете про проектирование баз данных, PaaS, мониторинг ошибок, Vite, ORM, фреймворк Fastify, шаблонизацию и Tailwind CSS.

Учебный проект Хекслета: https://ru.hexlet.io/programs/backend

Как это должно работать: https://files.hexlet.app/a/0rk6cs

Ссылка на проект на Render.com:
https://backend-project-6-inoh.onrender.com/

## Стек

- JavaScript
- Fastify
- TailwindCSS
- DrizzleORM
- PGLite (локально)
- Bugsink
- Vite
- Jest
- Eta

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/DrMetr/backend-project-6.git
cd backend-project-6
cp -n .env.example .env
```

Если не задать в .env переменную DATABASE_URL, то БД будет работать локально с помощью PGLite

## Использование

### Локально:

```bash
make setup   # зависимости, сборка ассетов, миграции
make start    # запуск сервера
# также можно запустить сервер командой npm start
```

### Тестирование

```bash
make test
```

## Мониторинг ошибок (Sentry)

Ошибки приложения отправляются в проект Sentry через официальный SDK @sentry/node.

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
