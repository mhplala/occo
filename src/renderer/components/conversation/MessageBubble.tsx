import { Bot, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ToolCallBlock } from './ToolCallBlock';
import type { ChatMessage, ContentBlock } from '@shared/types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  // Pair tool_use blocks with their results
  const blocks = renderContentBlocks(message.content);

  return (
    <div className={cn('flex gap-3 px-4 py-3', isUser ? 'bg-transparent' : 'bg-[var(--card)]')}>
      {/* Avatar */}
      <div className={cn(
        'w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5',
        isUser ? 'bg-[var(--muted)]' : 'bg-[var(--primary)]'
      )}>
        {isUser
          ? <User size={13} className="text-[var(--muted-foreground)]" />
          : <Bot size={13} className="text-[var(--primary-foreground)]" />
        }
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Role label */}
        <div className="text-[11px] font-semibold text-[var(--muted-foreground)]">
          {isUser ? 'You' : 'Claude'}
        </div>
        {blocks}
      </div>
    </div>
  );
}

function renderContentBlocks(content: ContentBlock[]) {
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < content.length) {
    const block = content[i];

    if (block.type === 'text') {
      elements.push(
        <div key={i} className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap break-words">
          {block.text}
        </div>
      );
    } else if (block.type === 'tool_use') {
      // Look ahead for the matching tool_result
      const nextBlock = content[i + 1];
      const toolResult =
        nextBlock?.type === 'tool_result' && nextBlock.tool_use_id === block.id
          ? nextBlock
          : undefined;

      elements.push(
        <ToolCallBlock key={i} toolUse={block} toolResult={toolResult} />
      );

      if (toolResult) i++; // Skip the paired result
    }
    // tool_result without a preceding tool_use is rare but just skip
    i++;
  }

  return elements;
}
