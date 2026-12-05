import React, { useState, useEffect } from 'react';
import type { Lang } from '@shared/lang';

interface UpdateNotification {
  type: 'available' | 'downloading' | 'ready' | 'error' | null;
  message?: string;
  progress?: number;
}

interface UpdaterProps {
  lang: Lang;
  onUpdateStatusChange?: (status: string) => void;
}

export const UpdaterNotification: React.FC<UpdaterProps> = ({ lang, onUpdateStatusChange }) => {
  const [notification, setNotification] = useState<UpdateNotification>({ type: null });

  useEffect(() => {
    if (!window.updater) return;

    const unsubscribers: Array<() => void> = [];

    // Available update
    unsubscribers.push(window.updater.onUpdateAvailable((data) => {
      setNotification({
        type: 'available',
        message: data.version
      });
      onUpdateStatusChange?.('update-available');
    }));

    // Update not available
    unsubscribers.push(window.updater.onUpdateNotAvailable(() => {
      // Silently dismiss if not needed
      setNotification({ type: null });
      onUpdateStatusChange?.('update-not-available');
    }));

    // Download progress
    unsubscribers.push(window.updater.onDownloadProgress((data) => {
      setNotification({
        type: 'downloading',
        progress: data.percent
      });
      onUpdateStatusChange?.('downloading');
    }));

    // Update downloaded and ready
    unsubscribers.push(window.updater.onUpdateDownloaded(() => {
      setNotification({
        type: 'ready'
      });
      onUpdateStatusChange?.('ready');
    }));

    // Error
    unsubscribers.push(window.updater.onError((data) => {
      setNotification({
        type: 'error',
        message: data.message
      });
      onUpdateStatusChange?.('error');
    }));

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [onUpdateStatusChange]);

  if (notification.type === null) return null;

  const style: React.CSSProperties = {
    position: 'fixed',
    bottom: 20,
    right: 20,
    padding: '16px 24px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    zIndex: 1000,
    maxWidth: '400px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  };

  if (notification.type === 'available') {
    return (
      <div style={{ ...style, backgroundColor: '#fff', border: '1px solid #e0e0e0' }}>
        <div style={{ marginBottom: 12, fontWeight: 500, fontSize: '14px', color: '#000' }}>
          {lang === 'en' ? 'Update Available' : 'Доступно обновление'}
        </div>
        <div style={{ fontSize: '13px', color: '#666', marginBottom: 12 }}>
          {lang === 'en' ? 'Version ' : 'Версия '}{notification.message}
          {lang === 'en' ? ' is available. The download will start automatically.' : ' доступна. Загрузка начнётся автоматически.'}
        </div>
      </div>
    );
  }

  if (notification.type === 'downloading') {
    return (
      <div style={{ ...style, backgroundColor: '#fff', border: '1px solid #e0e0e0' }}>
        <div style={{ marginBottom: 12, fontWeight: 500, fontSize: '14px', color: '#000' }}>
          {lang === 'en' ? 'Downloading Update' : 'Загрузка обновления'}
        </div>
        <div style={{ width: '100%', height: '4px', backgroundColor: '#e0e0e0', borderRadius: '2px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${notification.progress || 0}%`,
              height: '100%',
              backgroundColor: '#4CAF50',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: 8, textAlign: 'center' }}>
          {notification.progress || 0}%
        </div>
      </div>
    );
  }

  if (notification.type === 'ready') {
    return (
      <div style={{ ...style, backgroundColor: '#4CAF50', border: 'none', color: 'white' }}>
        <div style={{ marginBottom: 12, fontWeight: 500, fontSize: '14px' }}>
          {lang === 'en' ? 'Update Ready' : 'Обновление готово'}
        </div>
        <div style={{ fontSize: '13px', marginBottom: 12 }}>
          {lang === 'en' ? 'The update is ready to install. Restart the app to apply it.' : 'Обновление готово к установке. Перезагрузите приложение для применения.'}
        </div>
        <button
          onClick={() => {
            window.updater?.install();
          }}
          style={{
            padding: '8px 16px',
            backgroundColor: 'white',
            color: '#4CAF50',
            border: 'none',
            borderRadius: '4px',
            fontWeight: 500,
            cursor: 'pointer',
            fontSize: '13px',
            marginRight: 8
          }}
        >
          {lang === 'en' ? 'Restart Now' : 'Перезагрузить сейчас'}
        </button>
        <button
          onClick={() => setNotification({ type: null })}
          style={{
            padding: '8px 16px',
            backgroundColor: 'transparent',
            color: 'white',
            border: '1px solid white',
            borderRadius: '4px',
            fontWeight: 500,
            cursor: 'pointer',
            fontSize: '13px'
          }}
        >
          {lang === 'en' ? 'Later' : 'Позже'}
        </button>
      </div>
    );
  }

  if (notification.type === 'error') {
    return (
      <div style={{ ...style, backgroundColor: '#f44336', border: 'none', color: 'white' }}>
        <div style={{ marginBottom: 8, fontWeight: 500, fontSize: '14px' }}>
          {lang === 'en' ? 'Update Error' : 'Ошибка обновления'}
        </div>
        <div style={{ fontSize: '13px', marginBottom: 12 }}>
          {notification.message || (lang === 'en' ? 'An error occurred while checking for updates.' : 'Произошла ошибка при проверке обновлений.')}
        </div>
        <button
          onClick={() => setNotification({ type: null })}
          style={{
            padding: '6px 12px',
            backgroundColor: 'transparent',
            color: 'white',
            border: '1px solid white',
            borderRadius: '4px',
            fontWeight: 500,
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          {lang === 'en' ? 'Dismiss' : 'Закрыть'}
        </button>
      </div>
    );
  }

  return null;
};
