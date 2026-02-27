import { ipcMain, dialog, BrowserWindow } from 'electron';
import { IPC } from '../../shared/constants';
import { SessionManager } from '../session/SessionManager';
import { FileService } from '../filesystem/FileService';
import type { CLIEvent, SessionStatus } from '../../shared/types';

export function registerIpcHandlers(
  sessionManager: SessionManager,
  fileService: FileService,
  getMainWindow: () => BrowserWindow | null,
) {
  const sendToRenderer = (channel: string, ...args: unknown[]) => {
    const win = getMainWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(channel, ...args);
    }
  };

  // === Session handlers ===

  ipcMain.handle(IPC.SESSION_CREATE, async (_event, options) => {
    const sessionId = sessionManager.createSession(options);
    return sessionId;
  });

  ipcMain.handle(IPC.SESSION_SEND, async (_event, sessionId: string, message: string) => {
    sessionManager.sendMessage(sessionId, message);
  });

  ipcMain.handle(IPC.SESSION_STOP, async (_event, sessionId: string) => {
    sessionManager.stopSession(sessionId);
  });

  ipcMain.handle(IPC.SESSION_LIST, async () => {
    return sessionManager.getAllSessions();
  });

  // Forward session events to renderer
  sessionManager.on('session:event', (sessionId: string, event: CLIEvent) => {
    sendToRenderer(IPC.SESSION_EVENT, sessionId, event);
  });

  sessionManager.on('session:status', (sessionId: string, status: SessionStatus) => {
    sendToRenderer(IPC.SESSION_STATUS, sessionId, status);
  });

  sessionManager.on('session:error', (sessionId: string, error: Error) => {
    sendToRenderer(IPC.SESSION_STATUS, sessionId, 'error');
    console.error(`Session ${sessionId} error:`, error.message);
  });

  // === Team handlers ===

  ipcMain.handle(IPC.TEAM_CREATE, async (_event, options: {
    name: string;
    workingDirectory: string;
    roles: string[];
  }) => {
    // Create team leader session with team configuration prompt
    const teamId = `team-${Date.now()}`;
    const leaderSessionId = sessionManager.createSession({
      name: `${options.name} - Leader`,
      workingDirectory: options.workingDirectory,
      type: 'team-member',
      teamId,
      role: 'leader',
    });

    // Send initial prompt to leader to set up the team
    const rolesStr = options.roles.join(', ');
    const initPrompt = `You are the team leader for "${options.name}". Create a team with these roles: ${rolesStr}. Coordinate them to accomplish the user's goals.`;
    sessionManager.sendMessage(leaderSessionId, initPrompt);

    return teamId;
  });

  ipcMain.handle(IPC.TEAM_STOP, async (_event, teamId: string) => {
    const sessions = sessionManager.getAllSessions();
    for (const session of sessions) {
      if (session.teamId === teamId) {
        sessionManager.stopSession(session.id);
      }
    }
  });

  ipcMain.handle(IPC.TEAM_LIST, async () => {
    // Group sessions by teamId
    const sessions = sessionManager.getAllSessions();
    const teams = new Map<string, typeof sessions>();
    for (const session of sessions) {
      if (session.teamId) {
        const existing = teams.get(session.teamId) ?? [];
        existing.push(session);
        teams.set(session.teamId, existing);
      }
    }
    return Array.from(teams.entries()).map(([id, members]) => ({
      id,
      name: members[0]?.name?.split(' - ')[0] ?? id,
      members,
    }));
  });

  // === File System handlers ===

  ipcMain.handle(IPC.FS_READ_DIR, async (_event, dirPath: string) => {
    return fileService.readDirectory(dirPath);
  });

  ipcMain.handle(IPC.FS_READ_FILE, async (_event, filePath: string) => {
    return fileService.readFile(filePath);
  });

  ipcMain.handle(IPC.FS_WRITE_FILE, async (_event, filePath: string, content: string) => {
    return fileService.writeFile(filePath, content);
  });

  ipcMain.handle(IPC.FS_DELETE, async (_event, filePath: string) => {
    return fileService.deleteFile(filePath);
  });

  ipcMain.handle(IPC.FS_RENAME, async (_event, oldPath: string, newPath: string) => {
    return fileService.rename(oldPath, newPath);
  });

  ipcMain.handle(IPC.FS_CREATE_DIR, async (_event, dirPath: string) => {
    return fileService.createDirectory(dirPath);
  });

  ipcMain.handle(IPC.FS_GIT_STATUS, async (_event, dirPath: string) => {
    // Git status is embedded in readDirectory results via FileNode.gitStatus
    // This endpoint returns a directory listing which includes git status
    const nodes = await fileService.readDirectory(dirPath);
    const statuses: Record<string, string> = {};
    for (const node of nodes) {
      if (node.gitStatus) {
        statuses[node.path] = node.gitStatus;
      }
    }
    return statuses;
  });

  // === Dialog handlers ===

  ipcMain.handle(IPC.DIALOG_OPEN_DIR, async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
    });
    return result.canceled ? null : result.filePaths[0];
  });
}
