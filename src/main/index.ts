import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { SessionManager } from './session/SessionManager';
import { FileService } from './filesystem/FileService';
import { registerIpcHandlers } from './ipc/handlers';

if (started) {
  app.quit();
}

// Core services
const sessionManager = new SessionManager();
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

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// Register IPC handlers before window creation
app.on('ready', () => {
  registerIpcHandlers(sessionManager, fileService, () => mainWindow);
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

// Cleanup all Claude processes on quit
app.on('before-quit', () => {
  sessionManager.dispose();
});

// Also cleanup on unexpected exits
process.on('SIGTERM', () => {
  sessionManager.dispose();
  app.quit();
});

process.on('SIGINT', () => {
  sessionManager.dispose();
  app.quit();
});
