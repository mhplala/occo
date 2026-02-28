import { ipcMain, dialog, BrowserWindow } from 'electron';
import { randomUUID } from 'crypto';
import { IPC } from '../../shared/constants';
import { SessionManager } from '../session/SessionManager';
import { FileService } from '../filesystem/FileService';
import { DatabaseService } from '../database/DatabaseService';
import type { CLIEvent, CLISystemEvent, SessionStatus, ChatMessage, ContentBlock } from '../../shared/types';

export function registerIpcHandlers(
  sessionManager: SessionManager,
  fileService: FileService,
  db: DatabaseService,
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
    // Create and persist user message
    const userMsg: ChatMessage = {
      id: randomUUID(),
      sessionId,
      role: 'user',
      content: [{ type: 'text', text: message }],
      timestamp: Date.now(),
    };
    db.saveMessage(userMsg);

    // Update session preview
    db.updateSessionPreview(sessionId, message.slice(0, 100));

    // Send to CLI process — fire-and-forget so we don't block returning the user message.
    // If we await here, a slow CLI spawn (hooks, init) would delay the user message appearing in UI.
    sessionManager.sendMessage(sessionId, message).catch((err) => {
      console.error(`[ipc:SESSION_SEND] sendMessage failed for session=${sessionId}:`, err.message);
      sendToRenderer(IPC.SESSION_STATUS, sessionId, 'error');
    });

    // Return persisted message to renderer immediately
    return userMsg;
  });

  ipcMain.handle(IPC.SESSION_ANSWER, async (_event, sessionId: string, toolUseId: string, answer: string) => {
    // Answering an AskUserQuestion tool_use:
    // 1. Append a tool_result block to the assistant message containing this tool_use
    // 2. Send the text to CLI stdin (CLI treats it as the answer to the pending question)

    const toolResultBlock: ContentBlock = {
      type: 'tool_result',
      tool_use_id: toolUseId,
      content: answer,
    };

    // Try the in-memory accumulator first (current turn still open)
    const inFlight = currentAssistantMsg.get(sessionId);
    if (inFlight) {
      inFlight.content = [...inFlight.content, toolResultBlock];
      db.updateMessageContent(inFlight.id, inFlight.content);
      sendToRenderer(IPC.SESSION_MESSAGE_UPDATE, inFlight);
    } else {
      // Turn already closed (result event fired) — find the message from DB
      const msgs = db.getSessionMessages(sessionId);
      for (let i = msgs.length - 1; i >= 0; i--) {
        const msg = msgs[i];
        if (msg.role !== 'assistant') continue;
        const hasToolUse = msg.content.some(
          (b) => b.type === 'tool_use' && b.id === toolUseId
        );
        if (hasToolUse) {
          msg.content = [...msg.content, toolResultBlock];
          db.updateMessageContent(msg.id, msg.content);
          sendToRenderer(IPC.SESSION_MESSAGE_UPDATE, msg);
          break;
        }
      }
    }

    // Send to CLI process — CLI accepts plain text as the AskUserQuestion answer
    await sessionManager.sendMessage(sessionId, answer);
  });

  ipcMain.handle(IPC.SESSION_STOP, async (_event, sessionId: string) => {
    sessionManager.stopSession(sessionId);
  });

  ipcMain.handle(IPC.SESSION_LIST, async () => {
    return sessionManager.getAllSessions();
  });

  ipcMain.handle(IPC.SESSION_DELETE, async (_event, sessionId: string) => {
    sessionManager.deleteSession(sessionId);
  });

  ipcMain.handle(IPC.SESSION_MESSAGES, async (_event, sessionId: string) => {
    return db.getSessionMessages(sessionId);
  });

  // Track the current assistant message per session.
  // With --include-partial-messages, the event flow is:
  //   stream_event(message_start) → stream_event(content_block_start) →
  //   stream_event(content_block_delta) × N → assistant(partial) →
  //   stream_event(content_block_stop) → ... → assistant(final) → result
  //
  // We use stream_event deltas for real-time typewriter streaming, and
  // assistant events to reconcile the authoritative content from the CLI.
  const currentAssistantMsg = new Map<string, ChatMessage>();

  // Forward session events to renderer — create and persist messages
  sessionManager.on('session:event', (sessionId: string, event: CLIEvent) => {
    // Don't log noisy stream_event deltas at full verbosity
    if (event.type !== 'stream_event' && event.type !== 'rate_limit_event') {
      console.log(`[ipc:event] session=${sessionId.slice(0, 8)} type=${event.type}${event.type === 'system' ? `:${(event as CLISystemEvent).subtype}` : ''}`);
    }

    switch (event.type) {
      case 'stream_event': {
        const streamEvt = event.event;

        if (streamEvt.type === 'content_block_delta' && streamEvt.delta?.text) {
          // Real-time text streaming — append delta to current message
          let existing = currentAssistantMsg.get(sessionId);
          if (!existing) {
            // Create the message on first delta (before any assistant event)
            existing = {
              id: randomUUID(),
              sessionId,
              role: 'assistant',
              content: [{ type: 'text', text: '' }],
              timestamp: Date.now(),
            };
            currentAssistantMsg.set(sessionId, existing);
            db.saveMessage(existing);
            sendToRenderer(IPC.SESSION_MESSAGE, existing);
          }

          // Find or create the last text block to append to
          let lastTextBlock = existing.content[existing.content.length - 1];
          if (!lastTextBlock || lastTextBlock.type !== 'text') {
            lastTextBlock = { type: 'text', text: '' };
            existing.content = [...existing.content, lastTextBlock];
          }

          // Append the delta text
          if (lastTextBlock.type === 'text') {
            lastTextBlock.text += streamEvt.delta.text;
          }

          // Send incremental update to renderer (don't persist every delta — too noisy for DB)
          sendToRenderer(IPC.SESSION_MESSAGE_UPDATE, { ...existing, content: [...existing.content] });
        } else if (streamEvt.type === 'content_block_start' && streamEvt.content_block) {
          // New content block starting (could be tool_use, text, etc.)
          const block = streamEvt.content_block;
          const existing = currentAssistantMsg.get(sessionId);
          if (existing && block.type === 'tool_use') {
            // Add the tool_use block placeholder — deltas will fill in the input
            existing.content = [...existing.content, block];
            sendToRenderer(IPC.SESSION_MESSAGE_UPDATE, { ...existing, content: [...existing.content] });
          }
        }
        // Forward raw event for metadata tracking
        sendToRenderer(IPC.SESSION_EVENT, sessionId, event);
        break;
      }

      case 'assistant': {
        // Authoritative content from CLI — reconcile with our streaming state.
        // This fires periodically (partial) and finally (with stop_reason).
        const content = event.message.content;
        const existing = currentAssistantMsg.get(sessionId);

        if (existing) {
          // Replace content with authoritative version from CLI
          existing.content = content;
          db.updateMessageContent(existing.id, existing.content);
          sendToRenderer(IPC.SESSION_MESSAGE_UPDATE, existing);
        } else {
          // No streaming started yet — create message from assistant event
          const msg: ChatMessage = {
            id: randomUUID(),
            sessionId,
            role: 'assistant',
            content,
            timestamp: Date.now(),
          };
          currentAssistantMsg.set(sessionId, msg);
          db.saveMessage(msg);
          sendToRenderer(IPC.SESSION_MESSAGE, msg);
        }

        // Update session preview with latest text
        const allContent = existing?.content ?? content;
        const textBlock = allContent.find(
          (b): b is Extract<ContentBlock, { type: 'text' }> => b.type === 'text'
        );
        if (textBlock) {
          db.updateSessionPreview(sessionId, textBlock.text.slice(0, 100));
        }

        sendToRenderer(IPC.SESSION_EVENT, sessionId, event);
        break;
      }
      case 'system': {
        if (event.message) {
          const msg: ChatMessage = {
            id: randomUUID(),
            sessionId,
            role: 'system',
            content: [{ type: 'text', text: event.message }],
            timestamp: Date.now(),
          };
          db.saveMessage(msg);
          sendToRenderer(IPC.SESSION_MESSAGE, msg);
        }
        // Also send raw event
        sendToRenderer(IPC.SESSION_EVENT, sessionId, event);
        break;
      }
      case 'result': {
        // Turn complete — persist final state and clear accumulator
        const finalMsg = currentAssistantMsg.get(sessionId);
        if (finalMsg) {
          db.updateMessageContent(finalMsg.id, finalMsg.content);
        }
        currentAssistantMsg.delete(sessionId);
        sendToRenderer(IPC.SESSION_EVENT, sessionId, event);
        break;
      }
    }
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

  ipcMain.handle(IPC.FS_READ_FILE_BASE64, async (_event, filePath: string) => {
    return fileService.readFileBase64(filePath);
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
