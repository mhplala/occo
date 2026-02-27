# Claude Client Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Mac desktop app (Electron) that wraps Claude Code CLI with multi-agent team UI, DM-style session management, and VS Code-style file tree.

**Architecture:** Electron (Forge + Vite) with React + TypeScript renderer. Main process manages Claude CLI child processes via spawn with `--output-format stream-json`. IPC bridges events to React UI powered by Zustand stores.

**Tech Stack:** Electron Forge, Vite, React 18, TypeScript, Zustand, shadcn/ui, Tailwind CSS, Monaco Editor, chokidar, lucide-react

---

## Phase 1: Project Scaffolding

### Task 1: Initialize Electron Forge + Vite + React project

**Files:**
- Create: `package.json`
- Create: `forge.config.ts`
- Create: `tsconfig.json`
- Create: `vite.main.config.ts`
- Create: `vite.renderer.config.ts`
- Create: `vite.preload.config.ts`
- Create: `src/main/index.ts`
- Create: `src/preload/index.ts`
- Create: `src/renderer/index.html`
- Create: `src/renderer/main.tsx`
- Create: `src/renderer/App.tsx`

**Step 1: Create Electron Forge project with Vite template**

```bash
cd /Users/bytedance/Documents/claude-client
npm init electron-app@latest . -- --template=vite-typescript
```

**Step 2: Install React and core dependencies**

```bash
npm install react react-dom zustand
npm install -D @types/react @types/react-dom @vitejs/plugin-react tailwindcss @tailwindcss/vite
```

**Step 3: Configure Vite for React**

Update `vite.renderer.config.ts` to add React plugin and Tailwind.

**Step 4: Create basic React entry point**

Replace the default HTML/renderer with React mount point.

**Step 5: Verify app launches**

```bash
npm run start
```
Expected: Electron window opens with React app.

**Step 6: Commit**

```bash
git init && git add -A && git commit -m "feat: scaffold electron forge + vite + react project"
```

---

### Task 2: Configure Tailwind CSS + shadcn/ui

**Files:**
- Create: `src/renderer/styles/globals.css`
- Create: `components.json`
- Create: `src/renderer/lib/utils.ts`

**Step 1: Initialize Tailwind CSS**

Configure Tailwind in the renderer Vite config with `@tailwindcss/vite` plugin.

**Step 2: Create globals.css with Tailwind directives and CSS variables**

```css
@import "tailwindcss";

:root {
  --background: 0 0% 9%;
  --foreground: 0 0% 95%;
  --card: 0 0% 12%;
  --border: 0 0% 20%;
  --primary: 217 91% 60%;
  --muted: 0 0% 40%;
  --accent: 142 71% 45%;
  --destructive: 0 84% 60%;
}
```

**Step 3: Setup shadcn/ui with manual config**

Create `components.json` for shadcn/ui, install dependencies:

```bash
npm install class-variance-authority clsx tailwind-merge lucide-react
npm install -D @types/node
```

**Step 4: Verify styles work**

Add a styled element in App.tsx, confirm Tailwind classes apply.

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: configure tailwind css and shadcn/ui"
```

---

## Phase 2: Core Main Process Services

### Task 3: Implement shared types

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/shared/constants.ts`

**Step 1: Define all shared TypeScript types**

```typescript
// src/shared/types.ts

// === CLI Event Types ===
export interface CLISystemEvent {
  type: 'system';
  subtype: 'init' | string;
  session_id: string;
  message?: string;
}

export interface CLIAssistantEvent {
  type: 'message';
  role: 'assistant';
  model: string;
  content: ContentBlock[];
  stop_reason: string | null;
  usage?: TokenUsage;
}

export interface CLIResultEvent {
  type: 'result';
  duration_ms: number;
  cost?: TokenUsage;
  result?: string;
  session_id: string;
}

export type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: Record<string, any> }
  | { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean };

export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
}

export type CLIEvent = CLISystemEvent | CLIAssistantEvent | CLIResultEvent;

// === Session Types ===
export type SessionStatus = 'running' | 'idle' | 'stopped' | 'error';
export type SessionType = 'standalone' | 'team-member';

export interface SessionInfo {
  id: string;
  name: string;
  type: SessionType;
  teamId?: string;
  role?: string;
  status: SessionStatus;
  workingDirectory: string;
  conversationId?: string;
  createdAt: number;
  lastMessagePreview?: string;
}

// === Team Types ===
export interface TeamInfo {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'stopped';
  members: string[]; // session IDs
  createdAt: number;
}

// === Message Types (for UI) ===
export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: ContentBlock[];
  timestamp: number;
  isCollapsed?: boolean;
}

// === File Tree Types ===
export type FileStatus = 'modified' | 'untracked' | 'staged' | 'deleted' | 'clean';

export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
  gitStatus?: FileStatus;
}

// === IPC Channel Names ===
export const IPC = {
  // Session
  SESSION_CREATE: 'session:create',
  SESSION_SEND: 'session:send',
  SESSION_STOP: 'session:stop',
  SESSION_EVENT: 'session:event',
  SESSION_LIST: 'session:list',
  SESSION_STATUS: 'session:status',

  // Team
  TEAM_CREATE: 'team:create',
  TEAM_STOP: 'team:stop',
  TEAM_LIST: 'team:list',

  // File System
  FS_READ_DIR: 'fs:readDir',
  FS_READ_FILE: 'fs:readFile',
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
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: define shared types and IPC constants"
```

---

### Task 4: Implement CLIParser

**Files:**
- Create: `src/main/session/CLIParser.ts`
- Create: `src/main/__tests__/CLIParser.test.ts`

**Step 1: Write tests for CLIParser**

```typescript
// src/main/__tests__/CLIParser.test.ts
import { CLIParser } from '../session/CLIParser';

describe('CLIParser', () => {
  it('should parse a complete JSON line', () => {
    const parser = new CLIParser();
    const events: any[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('{"type":"system","subtype":"init","session_id":"abc"}\n');
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('system');
  });

  it('should handle chunked data across multiple feeds', () => {
    const parser = new CLIParser();
    const events: any[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('{"type":"sys');
    parser.feed('tem","subtype":"init","session_id":"abc"}\n');
    expect(events).toHaveLength(1);
  });

  it('should handle multiple events in one chunk', () => {
    const parser = new CLIParser();
    const events: any[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('{"type":"system","subtype":"init","session_id":"a"}\n{"type":"result","session_id":"a","duration_ms":100}\n');
    expect(events).toHaveLength(2);
  });

  it('should emit error for invalid JSON', () => {
    const parser = new CLIParser();
    const errors: any[] = [];
    parser.on('error', (e) => errors.push(e));

    parser.feed('not json\n');
    expect(errors).toHaveLength(1);
  });
});
```

**Step 2: Implement CLIParser**

```typescript
// src/main/session/CLIParser.ts
import { EventEmitter } from 'events';
import type { CLIEvent } from '../../shared/types';

export class CLIParser extends EventEmitter {
  private buffer = '';

  feed(chunk: string): void {
    this.buffer += chunk;
    const lines = this.buffer.split('\n');
    // Keep the last incomplete line in buffer
    this.buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const event: CLIEvent = JSON.parse(trimmed);
        this.emit('event', event);
      } catch (err) {
        this.emit('error', new Error(`Failed to parse: ${trimmed}`));
      }
    }
  }

  reset(): void {
    this.buffer = '';
  }
}
```

**Step 3: Run tests**

```bash
npx vitest run src/main/__tests__/CLIParser.test.ts
```

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: implement CLI stream-json parser with tests"
```

---

### Task 5: Implement SessionManager

**Files:**
- Create: `src/main/session/SessionManager.ts`

**Step 1: Implement SessionManager**

```typescript
// src/main/session/SessionManager.ts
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

    // Parse stdout
    proc.stdout?.on('data', (chunk: Buffer) => {
      parser.feed(chunk.toString());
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
    // For stream-json input format, send as JSON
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

  dispose(): void {
    for (const [id] of this.sessions) {
      this.stopSession(id);
    }
    this.sessions.clear();
  }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: implement session manager for CLI process lifecycle"
```

---

### Task 6: Implement FileService and FileWatcher

**Files:**
- Create: `src/main/filesystem/FileService.ts`
- Create: `src/main/filesystem/FileWatcher.ts`

**Step 1: Implement FileService**

File CRUD operations + git status integration.

**Step 2: Implement FileWatcher**

chokidar-based file watching with debounced change events.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: implement file service and watcher"
```

---

### Task 7: Implement IPC handlers

**Files:**
- Create: `src/main/ipc/handlers.ts`
- Modify: `src/main/index.ts`
- Create: `src/preload/index.ts`

**Step 1: Create IPC handler registration**

Register all ipcMain.handle() for session, team, and filesystem operations.

**Step 2: Create preload script**

Expose safe IPC methods via contextBridge.

**Step 3: Wire up in main/index.ts**

Initialize SessionManager, FileService, register IPC handlers.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: implement IPC handlers and preload bridge"
```

---

## Phase 3: Renderer UI

### Task 8: Implement App layout shell

**Files:**
- Create: `src/renderer/App.tsx`
- Create: `src/renderer/components/layout/AppLayout.tsx`
- Create: `src/renderer/components/layout/SidebarFile.tsx` (placeholder)
- Create: `src/renderer/components/layout/SidebarAgent.tsx` (placeholder)
- Create: `src/renderer/components/layout/MainPanel.tsx` (placeholder)
- Create: `src/renderer/components/layout/StatusBar.tsx`

**Step 1: Create the double-sidebar layout**

```
┌──────┬──────────┬────────────────────────┐
│ File │  Agent   │                        │
│ Tree │  List    │     Main Panel         │
│      │          │                        │
│      │          │                        │
├──────┴──────────┴────────────────────────┤
│              Status Bar                  │
└──────────────────────────────────────────┘
```

With resizable panels using CSS flexbox + drag handles.

**Step 2: Verify layout renders**

```bash
npm run start
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: implement app layout with double sidebar"
```

---

### Task 9: Implement Zustand stores

**Files:**
- Create: `src/renderer/stores/sessionStore.ts`
- Create: `src/renderer/stores/fileStore.ts`
- Create: `src/renderer/stores/uiStore.ts`

**Step 1: Implement session store**

```typescript
interface SessionStore {
  sessions: Map<string, SessionState>;
  teams: Map<string, TeamState>;
  activeSessionId: string | null;
  // actions
  setActiveSession: (id: string) => void;
  addSession: (session: SessionInfo) => void;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  updateStatus: (sessionId: string, status: SessionStatus) => void;
}
```

**Step 2: Implement file store and UI store**

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: implement zustand stores for session, file, and UI state"
```

---

### Task 10: Implement File Tree sidebar

**Files:**
- Create: `src/renderer/components/sidebar-file/FileTree.tsx`
- Create: `src/renderer/components/sidebar-file/FileTreeNode.tsx`
- Create: `src/renderer/components/sidebar-file/FileTreeToolbar.tsx`
- Create: `src/renderer/hooks/useFileTree.ts`

**Step 1: Implement recursive FileTree component**

With expand/collapse, file icons, git status colors, right-click context menu (new file, new folder, rename, delete).

**Step 2: Implement useFileTree hook**

Bridge IPC calls for reading directory and watching changes.

**Step 3: Verify file tree renders and navigates**

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: implement vs-code style file tree sidebar"
```

---

### Task 11: Implement Agent DM sidebar

**Files:**
- Create: `src/renderer/components/sidebar-agent/AgentSidebar.tsx`
- Create: `src/renderer/components/sidebar-agent/TeamGroup.tsx`
- Create: `src/renderer/components/sidebar-agent/AgentItem.tsx`
- Create: `src/renderer/components/sidebar-agent/SessionItem.tsx`
- Create: `src/renderer/components/sidebar-agent/NewSessionButton.tsx`

**Step 1: Implement grouped agent list**

Teams as collapsible groups with status indicators. Standalone sessions in separate group. Status lights (green=running, blue=working, gray=idle).

**Step 2: Implement NewSessionButton**

"+ New Session" and "+ New Team" dropdown.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: implement agent DM sidebar with team groups"
```

---

### Task 12: Implement Conversation View

**Files:**
- Create: `src/renderer/components/conversation/ConversationView.tsx`
- Create: `src/renderer/components/conversation/MessageBubble.tsx`
- Create: `src/renderer/components/conversation/ToolCallBlock.tsx`
- Create: `src/renderer/components/conversation/ThinkingBlock.tsx`
- Create: `src/renderer/components/conversation/InputBar.tsx`
- Create: `src/renderer/hooks/useSession.ts`

**Step 1: Implement ConversationView**

Scrollable message list with auto-scroll to bottom.

**Step 2: Implement MessageBubble**

Render user and assistant text messages with markdown support.

**Step 3: Implement ToolCallBlock**

Collapsible tool call display with tool name header and expandable detail.

**Step 4: Implement InputBar**

Text input with send button, support Enter to send, Shift+Enter for newline.

**Step 5: Implement useSession hook**

Bridge IPC for sending messages and subscribing to session events.

**Step 6: Commit**

```bash
git add -A && git commit -m "feat: implement conversation view with message bubbles and tool blocks"
```

---

### Task 13: Implement Tab system and Monaco code viewer

**Files:**
- Create: `src/renderer/components/main-panel/TabBar.tsx`
- Create: `src/renderer/components/editor/CodeView.tsx`

**Step 1: Install Monaco**

```bash
npm install @monaco-editor/react
```

**Step 2: Implement TabBar**

Tabs for switching between conversation views and file editors. Support close, reorder.

**Step 3: Implement CodeView**

Monaco editor in read-only mode for file viewing. Support diff view.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: implement tab system and monaco code viewer"
```

---

## Phase 4: Integration & Dialogs

### Task 14: Implement New Session / New Team dialogs

**Files:**
- Create: `src/renderer/components/dialogs/NewSessionDialog.tsx`
- Create: `src/renderer/components/dialogs/NewTeamDialog.tsx`

**Step 1: New Session dialog**

Directory picker + session name input. Calls IPC to create session.

**Step 2: New Team dialog**

Team name + directory + template selector. Pre-configured templates for common team compositions.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: implement new session and team creation dialogs"
```

---

### Task 15: End-to-end integration and polish

**Step 1: Wire all components together**

- New session → SessionManager → IPC → ConversationView
- File tree clicks → open in CodeView tab
- Agent sidebar clicks → switch conversation

**Step 2: Add error handling and loading states**

**Step 3: Add keyboard shortcuts**

- Cmd+N: New session
- Cmd+T: New team
- Cmd+W: Close tab
- Cmd+1-9: Switch tabs

**Step 4: Status bar implementation**

Show: active agents count, current working directory, connection status.

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: end-to-end integration and keyboard shortcuts"
```

---

## Phase 5: Testing & Package

### Task 16: Testing

- Unit tests for CLIParser, SessionManager
- Component tests for key UI components
- Integration test: create session → send message → verify event flow

### Task 17: Package for macOS

```bash
npm run make
```

Verify DMG output, app launches correctly on macOS.
