import { useState, useCallback, useRef } from 'react';
import { Send, Square } from 'lucide-react';
import { cn } from '../../lib/utils';

interface InputBarProps {
  onSend: (message: string) => void;
  onStop?: () => void;
  isRunning?: boolean;
  disabled?: boolean;
}

export function InputBar({ onSend, onStop, isRunning = false, disabled = false }: InputBarProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [value, disabled, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    // Auto-resize
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, []);

  return (
    <div className="shrink-0 border-t border-[var(--border)] p-3">
      <div className="flex items-end gap-2 max-w-3xl mx-auto">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Start a session to chat...' : 'Send a message... (Enter to send, Shift+Enter for new line)'}
          rows={1}
          disabled={disabled}
          className={cn(
            'flex-1 resize-none rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm',
            'text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]',
            'focus:outline-none focus:ring-1 focus:ring-[var(--ring)]',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        />
        {isRunning ? (
          <button
            onClick={onStop}
            className="shrink-0 p-2 rounded-lg bg-[var(--destructive)] text-[var(--destructive-foreground)] hover:opacity-90 transition-opacity"
            title="Stop generation"
          >
            <Square size={16} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={disabled || !value.trim()}
            className="shrink-0 p-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            <Send size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
