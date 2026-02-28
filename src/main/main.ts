import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import net from 'node:net';
import started from 'electron-squirrel-startup';
import { DatabaseService } from './database/DatabaseService';
import { SessionManager } from './session/SessionManager';
import { FileService } from './filesystem/FileService';
import { registerIpcHandlers } from './ipc/handlers';

if (started) {
  app.quit();
}

// Core services — DatabaseService must be created first
const db = new DatabaseService();
const sessionManager = new SessionManager(db);
const fileService = new FileService();

let mainWindow: BrowserWindow | null = null;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 12, y: 12 },
    backgroundColor: '#171717',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  /** Probe a TCP port until it accepts connections or timeout expires. */
  const waitForPort = (port: number, timeoutMs: number): Promise<boolean> => {
    return new Promise((resolve) => {
      const deadline = Date.now() + timeoutMs;
      const tryConnect = () => {
        if (Date.now() > deadline) {
          resolve(false);
          return;
        }
        const socket = net.connect({ host: '127.0.0.1', port }, () => {
          socket.destroy();
          resolve(true);
        });
        socket.on('error', () => {
          socket.destroy();
          setTimeout(tryConnect, 500);
        });
      };
      tryConnect();
    });
  };

  const loadApp = async () => {
    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
      // Wait for the Vite dev server port to accept TCP connections.
      // The Vite renderer config forces host: '127.0.0.1' so we probe IPv4.
      const url = new URL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
      const port = parseInt(url.port || '5173', 10);
      console.log(`[main] Waiting for Vite dev server on port ${port}...`);
      const ready = await waitForPort(port, 30000);
      if (ready) {
        console.log('[main] Vite dev server is ready, loading URL');
        await mainWindow!.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
      } else {
        console.error('[main] Vite dev server not available after 30s timeout');
      }
    } else {
      await mainWindow!.loadFile(
        path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      );
    }
  };

  loadApp().catch((err) => console.error('[main] loadApp failed:', err));

  // Log renderer console messages to main process stdout for debugging
  mainWindow.webContents.on('console-message', (_event, level, message, line, sourceId) => {
    const levelStr = ['DEBUG', 'INFO', 'WARN', 'ERROR'][level] ?? 'LOG';
    console.log(`[renderer:${levelStr}] ${message} (${sourceId}:${line})`);
  });

  // Catch renderer crashes
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error('[main] Renderer process gone:', details);
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error(`[main] did-fail-load: ${errorCode} ${errorDescription}`);
  });

  mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// Register IPC handlers and load persisted sessions before window creation
app.on('ready', () => {
  sessionManager.loadPersistedSessions();
  registerIpcHandlers(sessionManager, fileService, db, () => mainWindow);
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Cleanup all Claude processes on quit and close database
app.on('before-quit', () => {
  sessionManager.dispose();
  db.close();
});

// Also cleanup on unexpected exits
process.on('SIGTERM', () => {
  sessionManager.dispose();
  db.close();
  app.quit();
});

process.on('SIGINT', () => {
  sessionManager.dispose();
  db.close();
  app.quit();
});
