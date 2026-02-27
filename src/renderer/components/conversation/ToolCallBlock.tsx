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
} from 'lucide-react';
import { cn } from '../../lib/utils';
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

  return (
    <div className="rounded-lg border border-[var(--border)] overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-2 w-full px-3 py-2 text-left bg-[var(--muted)] hover:bg-[var(--border)] transition-colors"
      >
        {expanded ? (
          <ChevronDown size={12} className="text-[var(--muted-foreground)] shrink-0" />
        ) : (
          <ChevronRight size={12} className="text-[var(--muted-foreground)] shrink-0" />
        )}
        <Icon size={13} className="text-[var(--primary)] shrink-0" />
        <span className="text-xs font-medium flex-1">{toolUse.name}</span>
        {toolResult && (
          isError
            ? <XCircle size={13} className="text-[var(--destructive)] shrink-0" />
            : <CheckCircle2 size={13} className="text-[var(--accent)] shrink-0" />
        )}
        {!toolResult && (
          <span className="text-[10px] text-[var(--muted-foreground)] animate-pulse">running...</span>
        )}
      </button>

      {/* Detail */}
      {expanded && (
        <div className="border-t border-[var(--border)]">
          {/* Input */}
          <div className="px-3 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)] mb-1">Input</div>
            <pre className="text-[11px] text-[var(--foreground)] font-mono whitespace-pre-wrap break-words bg-[var(--background)] rounded p-2 max-h-40 overflow-y-auto">
              {JSON.stringify(toolUse.input, null, 2)}
            </pre>
          </div>

          {/* Output */}
          {toolResult && (
            <div className="px-3 py-2 border-t border-[var(--border)]">
              <div className={cn(
                'text-[10px] uppercase tracking-wider mb-1',
                isError ? 'text-[var(--destructive)]' : 'text-[var(--muted-foreground)]'
              )}>
                {isError ? 'Error' : 'Output'}
              </div>
              <pre className={cn(
                'text-[11px] font-mono whitespace-pre-wrap break-words rounded p-2 max-h-40 overflow-y-auto',
                isError
                  ? 'bg-[hsl(0,84%,60%,0.1)] text-[var(--destructive)]'
                  : 'bg-[var(--background)] text-[var(--foreground)]'
              )}>
                {toolResult.content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
