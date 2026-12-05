# Relocant

Приложение для переезда из страны A в страну B. Первая обкатка — пакет Serbia. Не копия сайта и не юрконсультация.

## Стек

Expo 57 · Expo Router · React Native · TypeScript

## Запуск

```bash
cd app
npm start
```

Android-эмулятор или телефон с Expo Go.

Вход: на экране выбрать, кто с телефоном — папа, Лена, Иван или «просто смотрю». Пароля нет.

## APK

Нужны Android SDK и JDK 17.

```bash
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd app
npx expo prebuild --platform android
npx expo run:android --variant release
```

Контент: `src/content/guide.ts`
