export const IPC = {
  // Session
  SESSION_CREATE: 'session:create',
  SESSION_SEND: 'session:send',
  SESSION_ANSWER: 'session:answer',
  SESSION_STOP: 'session:stop',
  SESSION_EVENT: 'session:event',
  SESSION_LIST: 'session:list',
  SESSION_STATUS: 'session:status',
  SESSION_DELETE: 'session:delete',
  SESSION_MESSAGES: 'session:messages',
  SESSION_MESSAGE: 'session:message',
  SESSION_MESSAGE_UPDATE: 'session:message:update',

  // Team
  TEAM_CREATE: 'team:create',
  TEAM_STOP: 'team:stop',
  TEAM_LIST: 'team:list',

  // File System
  FS_READ_DIR: 'fs:readDir',
  FS_READ_FILE: 'fs:readFile',
  FS_READ_FILE_BASE64: 'fs:readFileBase64',
  FS_WRITE_FILE: 'fs:writeFile',
  FS_DELETE: 'fs:delete',
  FS_RENAME: 'fs:rename',
  FS_CREATE_DIR: 'fs:createDir',
  FS_WATCH: 'fs:watch',
  FS_CHANGE: 'fs:change',
  FS_GIT_STATUS: 'fs:gitStatus',

  // Dialog
  DIALOG_OPEN_DIR: 'dialog:openDir',
} as const;

export type IPCChannel = (typeof IPC)[keyof typeof IPC];
