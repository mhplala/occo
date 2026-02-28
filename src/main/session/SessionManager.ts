import { spawn, execSync, ChildProcess } from 'child_process';
import { statSync } from 'fs';
import { EventEmitter } from 'events';
import { randomUUID } from 'crypto';
import { CLIParser } from './CLIParser';
import { DatabaseService } from '../database/DatabaseService';
import type { SessionInfo, SessionStatus, CLIEvent, CLISystemEvent, CLIResultEvent } from '../../shared/types';

/**
 * Resolve the full path to the `claude` CLI binary.
 * Electron GUI apps on macOS have a minimal PATH (/usr/bin:/bin:/usr/sbin:/sbin)
 * which doesn't include /opt/homebrew/bin, so `spawn('claude', ...)` would fail
 * with ENOENT. We resolve the path once at module load time.
 */
function resolveClaudeBinary(): string {
  // Common locations to check
  const candidates = [
    '/opt/homebrew/bin/claude',  // macOS Apple Silicon (Homebrew)
    '/usr/local/bin/claude',     // macOS Intel (Homebrew) / Linux
    '/usr/bin/claude',           // System-wide install
  ];

  // First, try each known location
  for (const p of candidates) {
    try {
      statSync(p);
      return p;
    } catch {
      // Not found, try next
    }
  }

  // Fall back to `which claude` using a shell with full user PATH
  try {
    const shell = process.env.SHELL || '/bin/zsh';
    const result = execSync(`${shell} -ilc "which claude"`, {
      timeout: 5000,
      encoding: 'utf-8',
    }).trim();
    if (result) return result;
  } catch {
    // Fall through
  }

  // Last resort — just return 'claude' and hope PATH is set
  console.warn('[SessionManager] Could not resolve full path to claude binary, using bare "claude"');
  return 'claude';
}

const CLAUDE_BIN = resolveClaudeBinary();
console.log(`[SessionManager] Using claude binary: ${CLAUDE_BIN}`);

interface ManagedSession {
  info: SessionInfo;
  process: ChildProcess | null;
  parser: CLIParser;
  /** Resolves once the CLI process is ready (init event received or error/exit). */
  ready: Promise<void>;
  resolveReady: (() => void) | null;
  /** Set to true when init event received — false means ready resolved due to error/exit. */
  initialized: boolean;
}

export class SessionManager extends EventEmitter {
  private sessions = new Map<string, ManagedSession>();
  private db: DatabaseService;

  constructor(db: DatabaseService) {
    super();
    this.db = db;
  }

  private static makeReadyPair(): { ready: Promise<void>; resolveReady: () => void } {
    let resolveReady!: () => void;
    const ready = new Promise<void>((r) => { resolveReady = r; });
    return { ready, resolveReady };
  }

  /** Load persisted sessions from DB on startup. Mark any "running" ones as "stopped". */
  loadPersistedSessions(): SessionInfo[] {
    const sessions = this.db.getAllSessions();
    for (const info of sessions) {
      // Any previously-running session is now stopped (app restarted)
      if (info.status === 'running' || info.status === 'idle') {
        info.status = 'stopped';
        this.db.updateSessionStatus(info.id, 'stopped');
      }
      // Add to in-memory map without a process
      const parser = new CLIParser();
      const { ready, resolveReady } = SessionManager.makeReadyPair();
      this.sessions.set(info.id, { info, process: null, parser, ready, resolveReady, initialized: false });
    }
    return sessions.map((s) => ({ ...s }));
  }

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

    const { ready, resolveReady } = SessionManager.makeReadyPair();
    const session: ManagedSession = { info, process: null, parser, ready, resolveReady, initialized: false };
    this.sessions.set(id, session);

    // Persist session to database
    this.db.saveSession(info);

    // Spawn the CLI process
    this.spawnCLIProcess(session, options.resumeSessionId);

    return id;
  }

  /** Spawn (or re-spawn) a CLI process for a session */
  private spawnCLIProcess(session: ManagedSession, resumeSessionId?: string): void {
    const { info } = session;

    const args = [
      '-p',
      '--output-format', 'stream-json',
      '--input-format', 'stream-json',
      '--verbose',
      '--include-partial-messages',
      // Permission handling: use stdio-based permission prompts so the CLI sends
      // permission requests as JSON events instead of blocking on a TTY prompt.
      // Combined with --allow-dangerously-skip-permissions so that permission mode
      // "bypassPermissions" can be used (auto-approve all tool calls for now).
      '--permission-prompt-tool', 'stdio',
      '--allow-dangerously-skip-permissions',
      '--dangerously-skip-permissions',
      '--allowedTools', 'Read,Write,Edit,Bash,Glob,Grep,WebFetch,WebSearch,TodoWrite,NotebookEdit,Task,AskUserQuestion',
      '--append-system-prompt', 'You are a general-purpose AI assistant. You can help with any topic, not just software engineering. Answer all questions to the best of your ability, including but not limited to: general knowledge, science, history, culture, creative writing, analysis, advice, and any other domain. Do not refuse or redirect questions simply because they are not about programming.\n\nIMPORTANT: When you need to ask the user a question with multiple-choice options, you MUST use the AskUserQuestion tool instead of writing the options as plain text. The AskUserQuestion tool renders an interactive selection panel in the UI. Never present numbered options in text and ask the user to reply with a number — always use AskUserQuestion for structured choices.',
    ];

    // Resume from conversation ID if available (for re-spawning stopped sessions)
    const resumeId = resumeSessionId ?? info.conversationId;
    if (resumeId) {
      args.push('--resume', resumeId);
    }

    const cleanEnv = { ...process.env };
    delete cleanEnv.CLAUDECODE;
    // Ensure PATH includes common binary locations (Electron GUI apps have minimal PATH)
    const extraPaths = ['/opt/homebrew/bin', '/opt/homebrew/sbin', '/usr/local/bin'];
    const currentPath = cleanEnv.PATH || '/usr/bin:/bin:/usr/sbin:/sbin';
    const missingPaths = extraPaths.filter(p => !currentPath.includes(p));
    if (missingPaths.length > 0) {
      cleanEnv.PATH = [...missingPaths, currentPath].join(':');
    }

    console.log(`[session:${info.id}] spawning: ${CLAUDE_BIN} ${args.slice(0, 4).join(' ')} ... (${args.length} args)`);

    const proc = spawn(CLAUDE_BIN, args, {
      cwd: info.workingDirectory,
      env: cleanEnv,
      stdio: ['pipe', 'pipe', 'pipe'],
      detached: false,
    });

    // Create a fresh parser and ready promise for re-spawned sessions.
    // Capture resolveReady locally so event handlers for THIS process don't
    // accidentally resolve a NEWER process's ready promise (race condition when
    // old process exits after a retry has already spawned a new one).
    const parser = new CLIParser();
    const { ready, resolveReady } = SessionManager.makeReadyPair();
    let resolved = false;
    const safeResolve = () => {
      if (!resolved) { resolved = true; resolveReady(); }
    };

    session.process = proc;
    session.parser = parser;
    session.ready = ready;
    session.resolveReady = safeResolve;
    session.initialized = false;
    info.status = 'running';
    this.db.updateSessionStatus(info.id, 'running');

    console.log(`[session:${info.id}] spawned CLI process pid=${proc.pid} resume=${resumeId ?? 'none'}`);

    // Parse stdout using feedBuffer for safe UTF-8 handling
    proc.stdout?.on('data', (chunk: Buffer) => {
      parser.feedBuffer(chunk);
    });

    parser.on('event', (event: CLIEvent) => {
      // Only log non-streaming events (stream_event logged in handlers.ts with more detail)
      if (event.type !== 'stream_event' && event.type !== 'rate_limit_event') {
        console.log(`[session:${info.id.slice(0, 8)}] event type=${event.type}${event.type === 'system' ? `:${(event as CLISystemEvent).subtype}` : ''}${event.type === 'result' ? ` error=${(event as CLIResultEvent).is_error}` : ''}`);
      }
      // Capture session ID from init event and mark process as ready
      if (event.type === 'system' && event.subtype === 'init') {
        info.conversationId = event.session_id;
        this.db.updateSessionConversationId(info.id, event.session_id);
        session.initialized = true;
        // Clear pending message — init means the message was accepted
        this.pendingMessages.delete(info.id);
        safeResolve();
      }
      // Handle error result from --resume with stale session ID:
      // CLI emits result with is_error=true immediately (before init).
      // Auto-retry as a fresh session with the pending message.
      if (event.type === 'result' && event.is_error) {
        const errors = event.errors ?? [];
        const isResumeError = errors.some(e => e.includes('No conversation found'));
        console.error(`[session:${info.id}] CLI returned error result: ${errors.join('; ')} (resumeError=${isResumeError})`);

        if (isResumeError && session.process === proc) {
          console.log(`[session:${info.id}] --resume failed, auto-retrying as fresh session`);
          // Kill the failed process
          proc.kill('SIGTERM');
          // Clear conversation ID so we don't try --resume again
          info.conversationId = undefined;
          // Spawn fresh (no --resume)
          this.spawnCLIProcess(session);
          // Re-send the pending message if any
          const pendingMsg = this.pendingMessages.get(info.id);
          if (pendingMsg) {
            // Wait briefly for the new process stdin to be ready, then write
            this.waitForStdinReady(session).then((ready) => {
              if (ready && session.process?.stdin?.writable) {
                console.log(`[session:${info.id}] re-sending pending message after retry`);
                this.writeMessageToStdin(session, pendingMsg);
                this.pendingMessages.delete(info.id);
              } else {
                console.error(`[session:${info.id}] retry spawn also failed`);
                this.emit('session:error', info.id, new Error('CLI process failed to start after retry'));
              }
            });
          }
          // Don't forward this error result to the renderer
          return;
        }

        safeResolve();
      }
      this.emit('session:event', info.id, event);
    });

    parser.on('error', (err: Error) => {
      this.emit('session:error', info.id, err);
    });

    proc.stderr?.on('data', (chunk: Buffer) => {
      const text = chunk.toString();
      // Log all stderr for debugging (filter [debug] later if too noisy)
      console.error(`[session:${info.id}] stderr (${text.length} chars):`, text.slice(0, 500));
      this.emit('session:stderr', info.id, text);
    });

    proc.on('exit', (code, signal) => {
      console.log(`[session:${info.id}] process pid=${proc.pid} exited code=${code} signal=${signal}`);
      // Only clear session.process if this is still the current process
      // (a new spawn may have already replaced it — don't nullify the new one)
      if (session.process === proc) {
        info.status = code === 0 ? 'idle' : 'error';
        session.process = null;
        this.db.updateSessionStatus(info.id, info.status);
        this.emit('session:status', info.id, info.status);
      }
      // Resolve ready in case process exits before init event
      safeResolve();
    });

    proc.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ENOENT') {
        console.error(`[session:${info.id}] FATAL: claude binary not found at "${CLAUDE_BIN}". Install claude CLI or check PATH.`);
      } else {
        console.error(`[session:${info.id}] process error (${err.code}):`, err.message);
      }
      // Only clear session.process if this is still the current process
      if (session.process === proc) {
        info.status = 'error';
        session.process = null;
        this.db.updateSessionStatus(info.id, 'error');
        this.emit('session:error', info.id, err);
      }
      safeResolve();
    });
  }

  /**
   * Wait for the process to be spawned and stdin to become writable.
   * In --input-format stream-json mode, the CLI does NOT emit 'init' until
   * it receives the first stdin message, so we must NOT wait for init here.
   */
  private waitForStdinReady(session: ManagedSession, timeoutMs = 5000): Promise<boolean> {
    return new Promise((resolve) => {
      const proc = session.process;
      if (!proc || !proc.stdin) { resolve(false); return; }
      if (proc.stdin.writable) { resolve(true); return; }
      const timer = setTimeout(() => resolve(false), timeoutMs);
      proc.stdin.once('ready', () => { clearTimeout(timer); resolve(true); });
      proc.once('error', () => { clearTimeout(timer); resolve(false); });
      proc.once('exit', () => { clearTimeout(timer); resolve(false); });
    });
  }

  /** Store pending message so event-based retry can re-send it */
  private pendingMessages = new Map<string, string>();

  async sendMessage(sessionId: string, message: string, parentToolUseId?: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // If session has no running process (e.g. restored from DB, or process exited), re-spawn CLI
    if (!session.process || !session.process.stdin?.writable) {
      console.log(`[session:${sessionId}] process not available, re-spawning CLI`);
      this.spawnCLIProcess(session);
    }

    const stdinReady = await this.waitForStdinReady(session);
    if (!stdinReady || !session.process?.stdin?.writable) {
      console.error(`[session:${sessionId}] stdin not writable after spawn — process may have exited`);
      this.emit('session:error', sessionId, new Error('CLI process failed to start'));
      return;
    }

    // Store message for potential retry (if --resume fails, the error handler will re-send)
    this.pendingMessages.set(sessionId, message);

    console.log(`[session:${sessionId}] writing message to stdin (${message.length} chars, parentToolUseId=${parentToolUseId ?? 'none'})`);
    this.writeMessageToStdin(session, message, parentToolUseId);
  }

  private writeMessageToStdin(session: ManagedSession, message: string, parentToolUseId?: string): void {
    // Use SDKUserMessage format expected by --input-format stream-json
    const input = JSON.stringify({
      type: 'user',
      session_id: session.info.conversationId ?? '',
      message: {
        role: 'user',
        content: message,
      },
      parent_tool_use_id: parentToolUseId ?? null,
    }) + '\n';
    session.process!.stdin!.write(input);
  }

  stopSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session?.process) {
      session.process.kill('SIGTERM');
      session.info.status = 'stopped';
      this.db.updateSessionStatus(sessionId, 'stopped');
      this.emit('session:status', sessionId, 'stopped');
    }
  }

  deleteSession(sessionId: string): void {
    this.stopSession(sessionId);
    this.sessions.delete(sessionId);
    this.db.deleteSession(sessionId);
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
      this.db.updateSessionStatus(sessionId, status);
      this.emit('session:status', sessionId, status);
    }
  }

  dispose(): void {
    for (const [id] of this.sessions) {
      const session = this.sessions.get(id);
      if (session?.process) {
        session.process.kill('SIGTERM');
        session.info.status = 'stopped';
        this.db.updateSessionStatus(id, 'stopped');
      }
    }
    this.sessions.clear();
  }
}
