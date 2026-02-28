import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import type { SessionInfo, ChatMessage } from '../../shared/types';

const DB_DIR = path.join(os.homedir(), '.claude-client');
const DB_PATH = path.join(DB_DIR, 'data.db');

export class DatabaseService {
  private db: Database.Database;

  constructor() {
    fs.mkdirSync(DB_DIR, { recursive: true });
    this.db = new Database(DB_PATH);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.createTables();
  }

  private createTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'standalone',
        team_id TEXT,
        role TEXT,
        status TEXT NOT NULL DEFAULT 'stopped',
        working_directory TEXT NOT NULL,
        conversation_id TEXT,
        created_at INTEGER NOT NULL,
        last_message_preview TEXT
      );

      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        is_collapsed INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_messages_session_ts
        ON messages(session_id, timestamp);
    `);
  }

  // === Session operations ===

  saveSession(info: SessionInfo): void {
    this.db.prepare(`
      INSERT OR REPLACE INTO sessions
        (id, name, type, team_id, role, status, working_directory, conversation_id, created_at, last_message_preview)
      VALUES
        (@id, @name, @type, @teamId, @role, @status, @workingDirectory, @conversationId, @createdAt, @lastMessagePreview)
    `).run({
      id: info.id,
      name: info.name,
      type: info.type,
      teamId: info.teamId ?? null,
      role: info.role ?? null,
      status: info.status,
      workingDirectory: info.workingDirectory,
      conversationId: info.conversationId ?? null,
      createdAt: info.createdAt,
      lastMessagePreview: info.lastMessagePreview ?? null,
    });
  }

  getAllSessions(): SessionInfo[] {
    const rows = this.db.prepare(`
      SELECT * FROM sessions ORDER BY created_at DESC
    `).all() as Array<{
      id: string;
      name: string;
      type: string;
      team_id: string | null;
      role: string | null;
      status: string;
      working_directory: string;
      conversation_id: string | null;
      created_at: number;
      last_message_preview: string | null;
    }>;

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type as SessionInfo['type'],
      teamId: row.team_id ?? undefined,
      role: row.role ?? undefined,
      status: row.status as SessionInfo['status'],
      workingDirectory: row.working_directory,
      conversationId: row.conversation_id ?? undefined,
      createdAt: row.created_at,
      lastMessagePreview: row.last_message_preview ?? undefined,
    }));
  }

  updateSessionStatus(sessionId: string, status: string): void {
    this.db.prepare(`
      UPDATE sessions SET status = ? WHERE id = ?
    `).run(status, sessionId);
  }

  updateSessionConversationId(sessionId: string, conversationId: string): void {
    this.db.prepare(`
      UPDATE sessions SET conversation_id = ? WHERE id = ?
    `).run(conversationId, sessionId);
  }

  updateSessionPreview(sessionId: string, preview: string): void {
    this.db.prepare(`
      UPDATE sessions SET last_message_preview = ? WHERE id = ?
    `).run(preview, sessionId);
  }

  deleteSession(sessionId: string): void {
    this.db.prepare(`DELETE FROM sessions WHERE id = ?`).run(sessionId);
  }

  // === Message operations ===

  saveMessage(msg: ChatMessage): void {
    this.db.prepare(`
      INSERT OR REPLACE INTO messages (id, session_id, role, content, timestamp, is_collapsed)
      VALUES (@id, @sessionId, @role, @content, @timestamp, @isCollapsed)
    `).run({
      id: msg.id,
      sessionId: msg.sessionId,
      role: msg.role,
      content: JSON.stringify(msg.content),
      timestamp: msg.timestamp,
      isCollapsed: msg.isCollapsed ? 1 : 0,
    });
  }

  saveMessages(msgs: ChatMessage[]): void {
    const insert = this.db.prepare(`
      INSERT OR REPLACE INTO messages (id, session_id, role, content, timestamp, is_collapsed)
      VALUES (@id, @sessionId, @role, @content, @timestamp, @isCollapsed)
    `);

    const tx = this.db.transaction((messages: ChatMessage[]) => {
      for (const msg of messages) {
        insert.run({
          id: msg.id,
          sessionId: msg.sessionId,
          role: msg.role,
          content: JSON.stringify(msg.content),
          timestamp: msg.timestamp,
          isCollapsed: msg.isCollapsed ? 1 : 0,
        });
      }
    });

    tx(msgs);
  }

  updateMessageContent(msgId: string, content: ChatMessage['content']): void {
    this.db.prepare(`
      UPDATE messages SET content = ? WHERE id = ?
    `).run(JSON.stringify(content), msgId);
  }

  getSessionMessages(sessionId: string): ChatMessage[] {
    const rows = this.db.prepare(`
      SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp ASC
    `).all(sessionId) as Array<{
      id: string;
      session_id: string;
      role: string;
      content: string;
      timestamp: number;
      is_collapsed: number;
    }>;

    return rows.map((row) => ({
      id: row.id,
      sessionId: row.session_id,
      role: row.role as ChatMessage['role'],
      content: JSON.parse(row.content),
      timestamp: row.timestamp,
      isCollapsed: row.is_collapsed === 1 ? true : undefined,
    }));
  }

  close(): void {
    this.db.close();
  }
}
