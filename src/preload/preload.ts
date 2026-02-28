import { contextBridge, ipcRenderer } from 'electron';
import { IPC } from '../shared/constants';
import type { SessionInfo, FileNode, CLIEvent, ChatMessage } from '../shared/types';

const api = {
  // === Session ===
  session: {
    create: (options: {
      name: string;
      workingDirectory: string;
      type?: 'standalone' | 'team-member';
      teamId?: string;
      role?: string;
      resumeSessionId?: string;
    }): Promise<string> => ipcRenderer.invoke(IPC.SESSION_CREATE, options),

    send: (sessionId: string, message: string): Promise<ChatMessage> =>
      ipcRenderer.invoke(IPC.SESSION_SEND, sessionId, message),

    answer: (sessionId: string, toolUseId: string, answer: string): Promise<void> =>
      ipcRenderer.invoke(IPC.SESSION_ANSWER, sessionId, toolUseId, answer),

    stop: (sessionId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.SESSION_STOP, sessionId),

    list: (): Promise<SessionInfo[]> =>
      ipcRenderer.invoke(IPC.SESSION_LIST),

    delete: (sessionId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.SESSION_DELETE, sessionId),

    getMessages: (sessionId: string): Promise<ChatMessage[]> =>
      ipcRenderer.invoke(IPC.SESSION_MESSAGES, sessionId),

    onEvent: (callback: (sessionId: string, event: CLIEvent) => void) => {
      const handler = (_: Electron.IpcRendererEvent, sessionId: string, event: CLIEvent) => {
        callback(sessionId, event);
      };
      ipcRenderer.on(IPC.SESSION_EVENT, handler);
      return () => ipcRenderer.removeListener(IPC.SESSION_EVENT, handler);
    },

    onStatus: (callback: (sessionId: string, status: string) => void) => {
      const handler = (_: Electron.IpcRendererEvent, sessionId: string, status: string) => {
        callback(sessionId, status);
      };
      ipcRenderer.on(IPC.SESSION_STATUS, handler);
      return () => ipcRenderer.removeListener(IPC.SESSION_STATUS, handler);
    },

    onMessage: (callback: (message: ChatMessage) => void) => {
      const handler = (_: Electron.IpcRendererEvent, message: ChatMessage) => {
        callback(message);
      };
      ipcRenderer.on(IPC.SESSION_MESSAGE, handler);
      return () => ipcRenderer.removeListener(IPC.SESSION_MESSAGE, handler);
    },

    onMessageUpdate: (callback: (message: ChatMessage) => void) => {
      const handler = (_: Electron.IpcRendererEvent, message: ChatMessage) => {
        callback(message);
      };
      ipcRenderer.on(IPC.SESSION_MESSAGE_UPDATE, handler);
      return () => ipcRenderer.removeListener(IPC.SESSION_MESSAGE_UPDATE, handler);
    },
  },

  // === Team ===
  team: {
    create: (options: {
      name: string;
      workingDirectory: string;
      roles: string[];
    }): Promise<string> => ipcRenderer.invoke(IPC.TEAM_CREATE, options),

    stop: (teamId: string): Promise<void> =>
      ipcRenderer.invoke(IPC.TEAM_STOP, teamId),

    list: (): Promise<unknown[]> =>
      ipcRenderer.invoke(IPC.TEAM_LIST),
  },

  // === File System ===
  fs: {
    readDir: (dirPath: string): Promise<FileNode[]> =>
      ipcRenderer.invoke(IPC.FS_READ_DIR, dirPath),

    readFile: (filePath: string): Promise<string> =>
      ipcRenderer.invoke(IPC.FS_READ_FILE, filePath),

    readFileBase64: (filePath: string): Promise<string> =>
      ipcRenderer.invoke(IPC.FS_READ_FILE_BASE64, filePath),

    writeFile: (filePath: string, content: string): Promise<void> =>
      ipcRenderer.invoke(IPC.FS_WRITE_FILE, filePath, content),

    delete: (filePath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.FS_DELETE, filePath),

    rename: (oldPath: string, newPath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.FS_RENAME, oldPath, newPath),

    createDir: (dirPath: string): Promise<void> =>
      ipcRenderer.invoke(IPC.FS_CREATE_DIR, dirPath),

    gitStatus: (dirPath: string): Promise<Record<string, string>> =>
      ipcRenderer.invoke(IPC.FS_GIT_STATUS, dirPath),

    onChange: (callback: (event: string, filePath: string) => void) => {
      const handler = (_: Electron.IpcRendererEvent, event: string, filePath: string) => {
        callback(event, filePath);
      };
      ipcRenderer.on(IPC.FS_CHANGE, handler);
      return () => ipcRenderer.removeListener(IPC.FS_CHANGE, handler);
    },
  },

  // === Dialog ===
  dialog: {
    openDir: (): Promise<string | null> =>
      ipcRenderer.invoke(IPC.DIALOG_OPEN_DIR),
  },
};

contextBridge.exposeInMainWorld('api', api);

export type ElectronAPI = typeof api;
