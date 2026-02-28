// === CLI Event Types ===
// These types match the actual Claude CLI --output-format stream-json output.

export interface CLISystemEvent {
  type: 'system';
  subtype: 'init' | 'hook_started' | 'hook_response' | string;
  session_id: string;
  message?: string;
  // init event fields
  tools?: string[];
  model?: string;
}

/** Actual CLI output: {"type":"assistant","message":{...Anthropic MessageParam...},"session_id":"..."} */
export interface CLIAssistantEvent {
  type: 'assistant';
  message: {
    role: 'assistant';
    model: string;
    content: ContentBlock[];
    stop_reason: string | null;
    usage?: TokenUsage;
  };
  session_id: string;
  parent_tool_use_id?: string | null;
}

export interface CLIResultEvent {
  type: 'result';
  subtype?: string;
  duration_ms: number;
  result?: string;
  session_id: string;
  total_cost_usd?: number;
  is_error?: boolean;
  errors?: string[];
  usage?: TokenUsage;
}

export type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'thinking'; thinking: string; signature?: string }
  | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean };

export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
}

/** Raw Anthropic streaming event, emitted when --include-partial-messages is used */
export interface CLIStreamEvent {
  type: 'stream_event';
  session_id: string;
  event: {
    type: 'content_block_start' | 'content_block_delta' | 'content_block_stop' |
          'message_start' | 'message_delta' | 'message_stop' | string;
    index?: number;
    content_block?: ContentBlock & { caller?: unknown };
    delta?: { type: string; text?: string; thinking?: string; partial_json?: string; stop_reason?: string };
    /** Token usage — present on message_delta events */
    usage?: TokenUsage;
    /** Message metadata — present on message_start events */
    message?: { model?: string; id?: string };
  };
}

/** Rate limit info, can be safely ignored for UI purposes */
export interface CLIRateLimitEvent {
  type: 'rate_limit_event';
  session_id: string;
}

export type CLIEvent = CLISystemEvent | CLIAssistantEvent | CLIResultEvent | CLIStreamEvent | CLIRateLimitEvent;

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
