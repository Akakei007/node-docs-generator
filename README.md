# Практическая работа №4.3 — PDF, QR-коды и Excel в Node.js

Репозиторий: https://github.com/Akakei007/node-docs-generator

## Запуск
Требуется Node.js 18+.

```bash
npm install
npm run dev
```
Откройте http://localhost:3000.

## Шрифты (обязательно для кириллицы в PDF)
PDFKit не включает кириллические шрифты. Скопируйте два TTF-файла с поддержкой кириллицы в папку `fonts/` и назовите:
- `regular.ttf` — обычное начертание;
- `bold.ttf` — жирное начертание.

В Windows можно взять `arial.ttf` и `arialbd.ttf` из `C:\Windows\Fonts\`.
В репозиторий сами системные шрифты добавлять не нужно — добавьте только папку и инструкцию.

## Проверка
- `GET /api/orders` — все заказы.
- `GET /api/orders?status=paid` — фильтр по статусу.
- `GET /api/orders/2` — заказ с 28 позициями.
- `GET /api/orders/2/pdf` — PDF в браузере (inline).
- `GET /api/orders/2/pdf?download=1` — скачивание PDF.
- `GET /api/orders/export/xlsx` — Excel с двумя листами.
- `GET /api/orders/export/xlsx?status=paid` — Excel по фильтру.

Для проверки PDF откройте заказ №2: длинные названия переносятся, таблица продолжается на следующей странице, QR-код ведёт на JSON заказа.
Для проверки Excel откройте оба листа, выберите итоговые ячейки и проверьте формулы в строке формул.

## Структура
- `data/orders.js` — тестовые данные (3 заказа, включая 28 позиций).
- `services/pdfService.js` — PDF, кириллица, QR, переносы, нумерация.
- `services/excelService.js` — два листа, формулы, стили, автоширина.
- `server.js` — API и отдача файлов.
- `public/index.html` — панель экспорта.

Скриншоты для отчёта добавьте в `docs/` после реального запуска и проверки в браузере/Excel.
