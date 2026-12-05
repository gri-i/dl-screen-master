import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import type { Lang } from '../shared/lang';

const { autoUpdater } = require('electron-updater');

type UpdateState = 'idle' | 'checking' | 'update-available' | 'update-not-available' | 'downloading' | 'ready' | 'error';

let updateState: UpdateState = 'idle';
let mainWindow: BrowserWindow | null = null;

export function initUpdater(window: BrowserWindow): void {
  mainWindow = window;

  // Logs для отладки обновлений
  const log = require('electron-log');
  autoUpdater.logger = log;
  (autoUpdater.logger as any).transports.file.level = 'info';

  // Проверяем обновления при запуске (через 10 секунд)
  setTimeout(() => {
    checkForUpdates();
  }, 10_000);

  // Проверяем каждый час
  setInterval(() => {
    checkForUpdates();
  }, 60 * 60 * 1000);
}

function getUpdateLocalization(lang: Lang) {
  if (lang === 'en') {
    return {
      updateAvailable: 'Update Available',
      updateAvailableMessage: 'A new version of DL_SCREEN MASTER is available.',
      updateAvailableDetail: 'The new version will be downloaded in the background. You can install it when ready.',
      installAndRestart: 'Install and Restart',
      later: 'Later',
      downloading: 'Downloading Update',
      downloadingMessage: 'Downloading DL_SCREEN MASTER update...',
      downloadComplete: 'Update Ready',
      downloadCompleteMessage: 'The update is ready to install.',
      installNow: 'Install Now',
      restartLater: 'Restart Later',
      error: 'Update Error',
      errorMessage: 'An error occurred while checking for updates.',
      checkManually: 'Check Manually'
    };
  }
  return {
    updateAvailable: 'Доступно обновление',
    updateAvailableMessage: 'Доступна новая версия DL_SCREEN MASTER.',
    updateAvailableDetail: 'Новая версия будет загружена в фоне. Вы сможете установить её когда будете готовы.',
    installAndRestart: 'Установить и перезагрузить',
    later: 'Позже',
    downloading: 'Загрузка обновления',
    downloadingMessage: 'Загрузка обновления DL_SCREEN MASTER...',
    downloadComplete: 'Обновление готово',
    downloadCompleteMessage: 'Обновление готово к установке.',
    installNow: 'Установить сейчас',
    restartLater: 'Перезагрузить позже',
    error: 'Ошибка при обновлении',
    errorMessage: 'Произошла ошибка при проверке обновлений.',
    checkManually: 'Проверить вручную'
  };
}

export async function checkForUpdates(lang: Lang = 'ru'): Promise<void> {
  if (updateState === 'checking' || updateState === 'downloading') return;

  updateState = 'checking';

  try {
    const result = await autoUpdater.checkForUpdatesAndNotify();

    if (result?.updateInfo) {
      updateState = 'update-available';
      
      if (mainWindow) {
        mainWindow.webContents.send('updater:status', {
          state: 'update-available',
          version: result.updateInfo.version
        });
      }
    } else {
      updateState = 'update-not-available';
      if (mainWindow) {
        mainWindow.webContents.send('updater:status', {
          state: 'update-not-available'
        });
      }
    }
  } catch (error) {
    updateState = 'error';
    console.error('Update check error:', error);
    if (mainWindow) {
      mainWindow.webContents.send('updater:status', {
        state: 'error',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export function setupUpdaterListeners(): void {
  autoUpdater.on('update-available', (info: any) => {
    updateState = 'update-available';
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-available', {
        version: info.version,
        releaseDate: info.releaseDate
      });
    }
  });

  autoUpdater.on('update-not-available', () => {
    updateState = 'idle';
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-not-available');
    }
  });

  autoUpdater.on('download-progress', (progress: any) => {
    updateState = 'downloading';
    if (mainWindow) {
      mainWindow.webContents.send('updater:download-progress', {
        percent: Math.round(progress.percent),
        bytesPerSecond: progress.bytesPerSecond,
        total: progress.total,
        transferred: progress.transferred
      });
    }
  });

  autoUpdater.on('update-downloaded', () => {
    updateState = 'ready';
    if (mainWindow) {
      mainWindow.webContents.send('updater:update-downloaded');
    }
  });

  autoUpdater.on('error', (error: any) => {
    updateState = 'error';
    console.error('Updater error:', error);
    if (mainWindow) {
      mainWindow.webContents.send('updater:error', {
        message: error?.message || 'Unknown error'
      });
    }
  });
}

// IPC Handlers
ipcMain.handle('updater:check', async (_event, lang: Lang = 'ru'): Promise<void> => {
  await checkForUpdates(lang);
});

ipcMain.handle('updater:install', async (): Promise<void> => {
  if (updateState === 'ready') {
    autoUpdater.quitAndInstall();
  }
});

ipcMain.handle('updater:status', (): UpdateState => updateState);

export function getUpdateState(): UpdateState {
  return updateState;
}

export function setMainWindow(window: BrowserWindow | null): void {
  mainWindow = window;
}
