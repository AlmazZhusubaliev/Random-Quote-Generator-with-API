# QuoteBook — Генератор цитат и коллекция избранных мыслей

**QuoteBook** — минималистичное адаптивное веб-приложение (Desktop & Mobile) на чистом JavaScript для поиска вдохновляющих цитат через API Ninjas, фильтрации по категориям, быстрого копирования и сохранения любимых фраз.

---

## Основной функционал

- **Генерация случайных цитат в реальном времени:** получение цитат, авторов и названий произведений через REST API с помощью кнопки «New quote».
- **Фильтрация по категориям:** переключение между темами (`All`, `Motivation`, `Wisdom`, `Success`, `Humour`) с мгновенным обновлением выдачи.
- **Копирование в один клик:** удобное копирование цитаты вместе с именем автора в буфер обмена (`navigator.clipboard`) с визуальным подтверждением (`Copied!`).
- **Коллекция «Favourite quotes»:** добавление и удаление цитат из избранного, автоматический подсчёт сохранённых записей в шапке и заголовке раздела, очистка всего списка кнопкой «Clean» и постоянное хранение в `localStorage` браузера.
- **Полный адаптив (ПК и телефон):** верстка выполнена строго по авторскому макету Figma с перестроением сетки и кнопок под мобильные экраны (`<= 768px`).

---

## Технологии и API

- **HTML5** — семантическая разметка (`header`, `main`, `section`, `article`, `blockquote`, `footer`).
- **CSS3** — CSS Grid, Flexbox, Media Queries, шрифтовая пара `Lora` + `Inter` с Google Fonts.
- **JavaScript (ES6+)** — асинхронные запросы `fetch` (`async/await`) с передачей ключа в заголовке `X-Api-Key`, работа с DOM, `localStorage` и Clipboard API.
- **API:** [API Ninjas Quotes API](https://api-ninjas.com/api/quotes) (`https://api.api-ninjas.com/v2/quotes`).
- **Дизайн:** авторский макет в [Figma](https://www.figma.com/design/D8UqLXiKKqH0xN9GPcnG6F/QuoteBook?node-id=0-1&t=C4doNkdpWSz3ISVg-1).
- **Презентация:** [QuoteBook — слова, к
которым возвращаются](https://drive.google.com/file/d/16fKb27ERacBlZnAO1SUzQjVmvOrg7Ic1/view?usp=sharing)
- **Сайт:** [QuoteBook — Words that are returned to](https://almazzhusubaliev.github.io/Random-Quote-Generator-with-API/)

---

## Структура проекта

```text
quotebook/
├── index.html      # Основная структура страницы, фильтры, карточка цитаты и сетка избранного
├── style.css       # Стили десктопной и мобильной версий в редакционном стиле
├── script.js       # Логика запросов к API Ninjas, фильтрация, копирование и работа с localStorage
└── README.md       # Документация проекта
