import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import { randomUUID } from 'crypto';
import { CLIParser } from './CLIParser';
import type { SessionInfo, SessionStatus, CLIEvent } from '../../shared/types';

interface ManagedSession {
  info: SessionInfo;
  process: ChildProcess | null;
  parser: CLIParser;
}

export class SessionManager extends EventEmitter {
  private sessions = new Map<string, ManagedSession>();

  createSession(options: {
    name: string;
    workingDirectory: string;
    type?: 'standalone' | 'team-member';
    teamId?: string;
    role?: string;
    resumeSessionId?: string;
  }): string {
    const id = randomUUID();
    const parser = new CLIParser();

    const args = [
      '-p',
      '--output-format', 'stream-json',
      '--input-format', 'stream-json',
      '--verbose',
    ];

    if (options.resumeSessionId) {
      args.push('--resume', options.resumeSessionId);
    }

    const proc = spawn('claude', args, {
      cwd: options.workingDirectory,
      env: { ...process.env, CLAUDECODE: '' },
      stdio: ['pipe', 'pipe', 'pipe'],
      detached: false,
    });

    const info: SessionInfo = {
      id,
      name: options.name,
      type: options.type ?? 'standalone',
      teamId: options.teamId,
      role: options.role,
      status: 'running',
      workingDirectory: options.workingDirectory,
      createdAt: Date.now(),
    };

    const session: ManagedSession = { info, process: proc, parser };
    this.sessions.set(id, session);

    // Parse stdout using feedBuffer for safe UTF-8 handling
    proc.stdout?.on('data', (chunk: Buffer) => {
      parser.feedBuffer(chunk);
    });

    parser.on('event', (event: CLIEvent) => {
      // Capture session ID from init event
      if (event.type === 'system' && event.subtype === 'init') {
        info.conversationId = event.session_id;
      }
      this.emit('session:event', id, event);
    });

    parser.on('error', (err: Error) => {
      this.emit('session:error', id, err);
    });

    proc.stderr?.on('data', (chunk: Buffer) => {
      this.emit('session:stderr', id, chunk.toString());
    });

    proc.on('exit', (code) => {
      info.status = code === 0 ? 'idle' : 'error';
      this.emit('session:status', id, info.status);
    });

    proc.on('error', (err) => {
      info.status = 'error';
      this.emit('session:error', id, err);
    });

    return id;
  }

  sendMessage(sessionId: string, message: string): void {
    const session = this.sessions.get(sessionId);
    if (!session?.process?.stdin?.writable) {
      throw new Error(`Session ${sessionId} is not writable`);
    }
    const input = JSON.stringify({
      type: 'user',
      content: message,
    }) + '\n';
    session.process.stdin.write(input);
  }

  stopSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session?.process) {
      session.process.kill('SIGTERM');
      session.info.status = 'stopped';
      this.emit('session:status', sessionId, 'stopped');
    }
  }

  getSession(sessionId: string): SessionInfo | undefined {
    return this.sessions.get(sessionId)?.info;
  }

  getAllSessions(): SessionInfo[] {
    return Array.from(this.sessions.values()).map(s => s.info);
  }

  updateSessionStatus(sessionId: string, status: SessionStatus): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.info.status = status;
      this.emit('session:status', sessionId, status);
    }
  }

  dispose(): void {
    for (const [id] of this.sessions) {
      this.stopSession(id);
    }
    this.sessions.clear();
  }
}
