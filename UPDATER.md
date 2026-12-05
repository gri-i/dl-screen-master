# Система обновления приложения

## Описание

Реализована система автоматического обновления для DL_SCREEN MASTER с использованием `electron-updater` и GitHub Releases.

## Возможности

- ✅ Автоматическая проверка обновлений при запуске (10 сек) и каждый час
- ✅ Загрузка обновлений в фоне без блокировки приложения
- ✅ Уведомления пользователю о доступных обновлениях
- ✅ Индикатор прогресса загрузки
- ✅ Локализация на русский и английский
- ✅ Обработка ошибок с информативными сообщениями

## Настройка GitHub Releases

### 1. Обновите package.json

Замените `your-github-username` и `your-repository-name` на реальные значения:

```json
"publish": {
  "provider": "github",
  "owner": "your-github-username",
  "repo": "your-repository-name"
}
```

### 2. Создайте GitHub Release

1. Перейдите в репозиторий на GitHub
2. Нажмите на "Releases" и создайте новый release
3. Установите tag версии (например: `v0.3.3`)
4. Загрузите файл установщика: `DL_SCREEN MASTER-0.3.3-win-x64.nsis.exe`
5. Опубликуйте release

### 3. Переменные окружения

Для автоматической публикации в GitHub используйте:

```bash
GH_TOKEN=your_github_token npm run package
```

Получить GitHub Token можно в Settings → Developer settings → Personal access tokens

## Использование в приложении

### В React компоненте

```tsx
import { UpdaterNotification } from './components/UpdaterNotification';

function App() {
  const [lang, setLang] = useState<Lang>('ru');

  return (
    <div>
      {/* Ваше приложение */}
      <UpdaterNotification lang={lang} />
    </div>
  );
}
```

### Прямое взаимодействие

```tsx
// Проверить обновления вручную
await window.updater.check('ru');

// Установить обновление
await window.updater.install();

// Получить статус
const status = await window.updater.status();

// Слушать события
const unsubscribe = window.updater.onUpdateAvailable((data) => {
  console.log(`Доступна версия ${data.version}`);
});

// Отписаться
unsubscribe();
```

## События обновления

### onUpdateAvailable
Триггерится, когда доступно новое обновление.
```tsx
window.updater.onUpdateAvailable(({ version, releaseDate }) => {
  console.log(`Версия ${version} от ${releaseDate}`);
});
```

### onUpdateNotAvailable
Триггерится, когда приложение на последней версии.

### onDownloadProgress
Отправляет прогресс загрузки.
```tsx
window.updater.onDownloadProgress(({ percent, bytesPerSecond }) => {
  console.log(`Загружено ${percent}%`);
});
```

### onUpdateDownloaded
Триггерится, когда обновление полностью загружено и готово к установке.

### onError
Отправляет информацию об ошибке.
```tsx
window.updater.onError(({ message }) => {
  console.error(`Ошибка обновления: ${message}`);
});
```

### onStatus
Отправляет общий статус обновления.
```tsx
window.updater.onStatus(({ state, version, message }) => {
  console.log(`Статус: ${state}`);
});
```

## Структура файлов

- `src/main/updater.ts` - Основной модуль автоматического обновления
- `src/renderer/components/UpdaterNotification.tsx` - React компонент для отображения уведомлений
- `src/main/preload.ts` - Экспорт API обновления в renderer процесс

## Поток обновления

1. **При запуске** → проверка обновлений через 10 сек
2. **Если доступно** → отправка уведомления пользователю
3. **Пользователь видит** → компонент `UpdaterNotification`
4. **Загрузка в фоне** → отображение прогресса
5. **После загрузки** → предложение перезагрузить приложение
6. **При согласии** → установка и перезагрузка

## Локализация

Система полностью локализована. Добавьте в `UpdaterNotification.tsx`:
- Русский язык (по умолчанию)
- Английский язык

Для других языков добавьте дополнительные строки в функцию `getUpdateLocalization`.

## Отладка

Логи обновления сохраняются в:
- Windows: `%APPDATA%/DL_SCREEN MASTER/logs/`
- macOS: `~/Library/Logs/DL_SCREEN MASTER/`

Для просмотра логов:
```tsx
import log from 'electron-log';
console.log(log.transports.file.getFile().path);
```

## Возможные ошибки

| Ошибка | Решение |
|--------|---------|
| "Cannot find release" | Проверьте наличие Release в GitHub с правильным тегом версии |
| "Invalid GitHub credentials" | Убедитесь что токен доступен через переменную GH_TOKEN |
| "No artifacts" | Загрузите файл установщика в Release |

## Будущие улучшения

- [ ] Дельта-обновления (скачивание только изменённых файлов)
- [ ] Настраиваемые интервалы проверки
- [ ] История обновлений
- [ ] Откат к предыдущей версии
