import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Terminal,
  FileEdit,
  Search,
  Globe,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import type { ContentBlock } from '@shared/types';

const TOOL_ICONS: Record<string, typeof Terminal> = {
  Bash: Terminal,
  Edit: FileEdit,
  Write: FileEdit,
  Read: Search,
  Grep: Search,
  Glob: Search,
  WebFetch: Globe,
  WebSearch: Globe,
};

interface ToolCallBlockProps {
  toolUse: Extract<ContentBlock, { type: 'tool_use' }>;
  toolResult?: Extract<ContentBlock, { type: 'tool_result' }>;
}

export function ToolCallBlock({ toolUse, toolResult }: ToolCallBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const Icon = TOOL_ICONS[toolUse.name] ?? Terminal;
  const isError = toolResult?.is_error;
  const isPending = !toolResult;

  return (
    <div style={{
      borderRadius: '8px',
      border: '1px solid var(--border)',
      overflow: 'hidden',
      background: 'var(--card)',
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded((e) => !e)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
          padding: '10px 14px',
          textAlign: 'left',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'inherit',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--card-hover)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
      >
        {expanded ? (
          <ChevronDown size={10} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
        ) : (
          <ChevronRight size={10} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
        )}
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '4px',
          background: 'var(--muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={12} style={{ color: 'var(--muted-foreground)' }} />
        </div>
        <span style={{ fontSize: '12px', fontWeight: 500, flex: 1, color: 'var(--foreground)' }}>
          {toolUse.name}
        </span>
        {isPending && (
          <Loader2 size={14} style={{ color: 'var(--primary)', flexShrink: 0, animation: 'spin 1s linear infinite' }} />
        )}
        {toolResult && !isError && (
          <CheckCircle2 size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
        )}
        {isError && (
          <XCircle size={14} style={{ color: 'var(--destructive)', flexShrink: 0 }} />
        )}
      </button>

      {/* Detail */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)' }}>
          {/* Input */}
          <div style={{ padding: '12px 14px' }}>
            <div style={{
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-tertiary)',
              marginBottom: '8px',
              fontWeight: 600,
            }}>Input</div>
            <pre style={{
              fontSize: '11px',
              color: 'var(--foreground)',
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              background: 'var(--background)',
              borderRadius: '6px',
              padding: '12px',
              maxHeight: '160px',
              overflowY: 'auto',
              border: '1px solid var(--border-subtle)',
              margin: 0,
            }}>
              {JSON.stringify(toolUse.input, null, 2)}
            </pre>
          </div>

          {/* Output */}
          {toolResult && (
            <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)' }}>
              <div style={{
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
                fontWeight: 600,
                color: isError ? 'var(--destructive)' : 'var(--text-tertiary)',
              }}>
                {isError ? 'Error' : 'Output'}
              </div>
              <pre style={{
                fontSize: '11px',
                fontFamily: "'SF Mono', 'Fira Code', monospace",
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                borderRadius: '6px',
                padding: '12px',
                maxHeight: '160px',
                overflowY: 'auto',
                margin: 0,
                ...(isError ? {
                  background: 'hsl(0, 72%, 55%, 0.06)',
                  color: 'var(--destructive)',
                  border: '1px solid hsl(0, 72%, 55%, 0.15)',
                } : {
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  border: '1px solid var(--border-subtle)',
                }),
              }}>
                {toolResult.content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
