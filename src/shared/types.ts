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
  | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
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
