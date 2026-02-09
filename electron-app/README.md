# Sudoku Solver - Electron + React App

Универсальный решатель судоку с пошаговым объяснением, созданный на Electron + React.

## Установка и запуск

### 1. Установите зависимости

```bash
npm install
```

### 2. Запустите приложение в режиме разработки

```bash
npm start
```

Или для автоматической пересборки при изменениях:

```bash
npm run dev
```

## Сборка .exe файла для Windows

### Простой способ (рекомендуется)

```bash
npm run build:win
```

Готовый `.exe` файл будет в папке `dist/`.

### Альтернативный способ

```bash
npm run build
```

Это создаст установщик для Windows в папке `dist/`.

## Структура проекта

```
electron-app/
├── main.js              # Electron main process
├── preload.js           # Preload script
├── webpack.config.js    # Webpack configuration
├── package.json         # Dependencies and scripts
├── src/
│   ├── index.jsx       # React entry point
│   ├── App.jsx         # Main React component
│   ├── sudokuSolver.js # Sudoku solving logic
│   ├── styles.css      # Global styles
│   └── components/     # React components
│       ├── SudokuGrid.jsx
│       ├── ControlPanel.jsx
│       ├── SettingsPanel.jsx
│       └── LogPanel.jsx
└── dist/               # Built files (after npm run build)
```

## Возможности

- ✅ Универсальные размеры судоку (4×4 до 16×16)
- ✅ Настраиваемые размеры блоков
- ✅ Пошаговое решение с объяснениями
- ✅ Автоматическое решение с визуализацией
- ✅ Навигация стрелками по клеткам
- ✅ Красивый современный интерфейс
- ✅ Лог всех шагов решения

## Технологии

- **Electron** - для создания десктопного приложения
- **React** - для UI
- **Webpack** - для сборки
- **electron-builder** - для создания .exe файлов

## Разработка

Для разработки с hot-reload:

```bash
npm run dev
```

Это запустит Electron и будет автоматически пересобирать при изменениях.

## Сборка для других платформ

- **Windows**: `npm run build:win`
- **macOS**: `npm run build -- --mac`
- **Linux**: `npm run build -- --linux`

## Требования

- Node.js 16+ 
- npm или yarn

