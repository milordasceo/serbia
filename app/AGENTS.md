# app/ — Relocant

Expo. Переезд из страны A в страну B. Первая обкатка — пакет Serbia.

## Стек

Expo 57 · RN 0.86 · React 19.2 · Expo Router · React Native + Reanimated.  
UI: `src/theme.ts` + `src/components/ui.tsx` (без HeroUI / Uniwind).  
Пакет `family.serbia.mini`. Не менять без нужды.

## Слои

- Логин + онбординг / Дом / Маршрут / Семья / шаг + Подробнее / профиль — продукт
- Рюкзак — бывшие Гайд + Страна + Поиск
- `src/content/quest.ts` — шаги маршрута (не главный UI)
- `src/lib/marathon.ts` — сессия, current/next, статусы семьи, достижения
- `src/lib/marathon-store.tsx` — FileSystem JSON
- `guide.ts` / `country.ts` — справка в рюкзаке

## Нельзя

- Надевать чужие глаза (переключатель Папа/Лена/Иван).
- Ленту квестов на Доме. Дом — один текущий шаг.
- Пять энциклопедических табов. Статьи живут в рюкзаке.
- Копировать статьи Олега. Трогать `sources/`.
- Ломать факты: апостиль на РФ не нужен; перевод только у sudski tumač; справка о несудимости обычно не нужна.
- Менять OTA identity (`slug` `serbia-mini`, package, updates URL).

## Потом, не сейчас

Google Play, веб, вторая страна, настоящий бэкенд.

## Команды

```
cd app
npm start
npm run typecheck
npm test
```
