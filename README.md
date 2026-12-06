# Семь состояний — чакральный атлас

[![Build APK](https://github.com/vladimirgorodok/seven-states/actions/workflows/build-apk.yml/badge.svg)](https://github.com/vladimirgorodok/seven-states/actions/workflows/build-apk.yml)

Ритм недели, интерактивная карта чакр и спокойные практики.

## Что это

Автономное приложение без привязки к внешним платформам и аккаунтам.
Android-сборка (Capacitor) включает интерфейс внутрь APK.

## Установка (Android)

Готовый APK — на странице релиза:

**[Скачать Семь состояний APK](https://github.com/vladimirgorodok/seven-states/releases/latest/download/seven-states.apk)** · [все релизы](https://github.com/vladimirgorodok/seven-states/releases)

APK собирается автоматически в GitHub Actions при каждом изменении
(workflow `build-apk.yml`) и прикладывается к релизу по тегу `v*`.

## Возможности

- Атлас семи чакр с описаниями.
- Ритм недели и соответствия дней.
- Позы и практики с иллюстрациями.
- Звуковые практики (тональные частоты).
- Полностью офлайн.

## Разработка

```bash
npm install
npm run dev        # http://localhost:3000
```

## Сборка сайта

```bash
npm run build      # статика в out/
```

## Сборка APK

```bash
npm run android
```

Готовый файл:

```
cap-android/android/app/build/outputs/apk/debug/app-debug.apk
```

## Значки и сплэш

Исходники в `assets/`: `icon.png` (с фоном), `foreground.png` (символ),
`splash.png`. Из них `android/make_graphics.py` рисует adaptive-значок (safe zone и themed-icon на Android 13+), круглый значок и сплэши для всех ориентаций с логотипом и названием.

## Технологии

Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, Capacitor 7.

## Лицензия

MIT — см. [LICENSE](LICENSE).
