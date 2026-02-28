import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ToolCallBlock } from './ToolCallBlock';
import type { ChatMessage, ContentBlock } from '@shared/types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const blocks = renderContentBlocks(message.content, isUser);

  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      padding: '14px 20px',
    }}>
      {/* Avatar */}
      <div style={{
        width: '24px',
        height: '24px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: '2px',
        ...(isUser ? {
          background: 'var(--user-avatar-bg)',
          border: '1px solid var(--user-avatar-ring)',
        } : {
          background: 'linear-gradient(135deg, hsl(24, 90%, 58%) 0%, hsl(16, 85%, 50%) 100%)',
        }),
      }}>
        {isUser ? (
          <span style={{
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--user-avatar-color)',
            lineHeight: 1,
          }}>U</span>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M2 14h2" />
            <path d="M20 14h2" />
            <path d="M15 13v2" />
            <path d="M9 13v2" />
          </svg>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Role label */}
        <div style={{
          fontSize: '12px',
          fontWeight: 600,
          marginBottom: '4px',
          color: isUser ? 'var(--text-secondary)' : 'var(--foreground)',
        }}>
          {isUser ? 'You' : 'Claude'}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {blocks}
        </div>
      </div>
    </div>
  );
}

function renderContentBlocks(content: ContentBlock[], isUser: boolean) {
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < content.length) {
    const block = content[i];

    if (block.type === 'thinking') {
      // Render thinking blocks as collapsible sections
      if (block.thinking) {
        elements.push(<ThinkingBlockCollapsible key={i} text={block.thinking} />);
      }
    } else if (block.type === 'text') {
      if (isUser) {
        // User messages: plain text, no markdown
        elements.push(
          <div key={i} style={{
            fontSize: '13px',
            color: 'var(--foreground)',
            lineHeight: 1.7,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            {block.text}
          </div>
        );
      } else {
        // Assistant messages: render as markdown
        elements.push(
          <div key={i} className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {block.text}
            </ReactMarkdown>
          </div>
        );
      }
    } else if (block.type === 'tool_use') {
      const nextBlock = content[i + 1];
      const toolResult =
        nextBlock?.type === 'tool_result' && nextBlock.tool_use_id === block.id
          ? nextBlock
          : undefined;

      // Hide pending AskUserQuestion — it's rendered as a bottom panel instead
      if (block.name === 'AskUserQuestion' && !toolResult) {
        i++;
        continue;
      }

      elements.push(
        <ToolCallBlock key={i} toolUse={block} toolResult={toolResult} />
      );

      if (toolResult) i++;
    }
    i++;
  }

  return elements;
}

function ThinkingBlockCollapsible({ text }: { text: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const preview = text.slice(0, 80).replace(/\n/g, ' ');

  return (
    <div style={{
      borderRadius: '8px',
      border: '1px solid var(--border)',
      background: 'var(--muted)',
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          width: '100%',
          padding: '8px 12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-tertiary)',
          fontSize: '12px',
          textAlign: 'left',
        }}
      >
        <span style={{
          display: 'inline-block',
          transition: 'transform 0.15s',
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          fontSize: '10px',
        }}>
          ▶
        </span>
        <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Thinking</span>
        {!isOpen && (
          <span style={{ opacity: 0.6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
            {preview}...
          </span>
        )}
      </button>
      {isOpen && (
        <div style={{
          padding: '0 12px 10px',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          maxHeight: '300px',
          overflowY: 'auto',
        }}>
          {text}
        </div>
      )}
    </div>
  );
}
