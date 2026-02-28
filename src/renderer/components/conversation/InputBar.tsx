import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { ArrowUp, Square, Paperclip, Command, Loader2 } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';

interface InputBarProps {
  onSend: (message: string) => void;
  onStop?: () => void;
  isRunning?: boolean;
  disabled?: boolean;
}

export function InputBar({ onSend, onStop, isRunning = false, disabled = false }: InputBarProps) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Session metadata for status bar
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const sessions = useSessionStore((s) => s.sessions);
  const session = useMemo(
    () => (activeSessionId ? sessions.get(activeSessionId) : undefined),
    [sessions, activeSessionId]
  );
  const meta = session?.meta;

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled || isRunning) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [value, disabled, isRunning, onSend]);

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
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, []);

  // Global ⌘Esc to focus/unfocus
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && e.metaKey) {
        e.preventDefault();
        if (document.activeElement === textareaRef.current) {
          textareaRef.current?.blur();
        } else {
          textareaRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const hasValue = value.trim().length > 0;

  // Token usage
  const inputTokens = meta?.totalInputTokens ?? 0;
  const outputTokens = meta?.totalOutputTokens ?? 0;
  const totalTokens = inputTokens + outputTokens;
  const usagePct = totalTokens > 0 ? Math.min(100, Math.round((totalTokens / 200_000) * 100)) : 0;

  function formatTokens(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return String(n);
  }

  return (
    <div className="shrink-0" style={{ padding: '8px 16px 16px' }}>
      <div style={{ maxWidth: '768px', margin: '0 auto' }}>
        {/* Main container */}
        <div
          style={{
            borderRadius: '12px',
            border: `1px solid ${isFocused && !disabled ? 'var(--input-border-focus)' : 'var(--input-border)'}`,
            background: 'var(--input-bg)',
            boxShadow: isFocused && !disabled ? 'var(--input-shadow-focus)' : 'var(--input-shadow)',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
        >
          {/* Textarea */}
          <div style={{ padding: '12px 14px 4px' }}>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={disabled ? 'Start a session to chat...' : 'Message Claude...'}
              rows={1}
              disabled={disabled}
              style={{
                width: '100%',
                resize: 'none',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--foreground)',
                fontSize: '13px',
                lineHeight: '1.6',
                fontFamily: 'inherit',
              }}
            />
          </div>

          {/* Bottom bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px 10px',
              gap: '8px',
            }}
          >
            {/* Left: status info */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minWidth: 0,
                overflow: 'hidden',
              }}
            >
              {/* Mode / activity indicator */}
              {activeSessionId && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    color: isRunning ? 'var(--status-running-text)' : 'var(--status-meta-text)',
                    whiteSpace: 'nowrap',
                    fontWeight: 500,
                  }}
                >
                  {isRunning ? (
                    <Loader2
                      size={12}
                      style={{ animation: 'spin 1.2s linear infinite' }}
                    />
                  ) : (
                    <span style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'var(--status-ready-dot)',
                      flexShrink: 0,
                    }} />
                  )}
                  <span>
                    {isRunning
                      ? meta?.currentToolName
                        ? `Running ${meta.currentToolName}`
                        : 'Thinking'
                      : 'Ready'
                    }
                  </span>
                </div>
              )}

              {/* Usage — show token counts */}
              {totalTokens > 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    color: 'var(--status-meta-text)',
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {/* Mini progress bar */}
                  <div style={{
                    width: '32px',
                    height: '3px',
                    borderRadius: '2px',
                    background: 'var(--usage-bar-bg)',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${usagePct}%`,
                      height: '100%',
                      borderRadius: '2px',
                      background: usagePct > 80
                        ? 'var(--usage-bar-high)'
                        : usagePct > 50
                          ? 'var(--usage-bar-mid)'
                          : 'var(--usage-bar-low)',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                  <span title={`Input: ${inputTokens.toLocaleString()} · Output: ${outputTokens.toLocaleString()}`}>
                    {formatTokens(totalTokens)} tokens
                  </span>
                </div>
              )}
            </div>

            {/* Right: action buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
              {/* Attach */}
              <IconButton disabled={disabled} title="Attach file">
                <Paperclip size={14} />
              </IconButton>

              {/* Slash commands */}
              <IconButton disabled={disabled} title="Commands" isMono>
                /
              </IconButton>

              {/* Send / Stop */}
              {isRunning ? (
                <button
                  onClick={onStop}
                  title="Stop"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    background: 'var(--stop-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--stop-bg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--stop-bg)';
                  }}
                >
                  <Square size={10} fill="currentColor" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={disabled || !hasValue}
                  title="Send"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    border: 'none',
                    background: hasValue && !disabled
                      ? 'var(--send-bg)'
                      : 'var(--send-bg-disabled)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: hasValue && !disabled ? 'pointer' : 'not-allowed',
                    color: hasValue && !disabled
                      ? 'var(--send-fg)'
                      : 'var(--send-fg-disabled)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (hasValue && !disabled) {
                      e.currentTarget.style.background = 'var(--send-bg-hover)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = hasValue && !disabled
                      ? 'var(--send-bg)'
                      : 'var(--send-bg-disabled)';
                  }}
                >
                  <ArrowUp size={14} strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Shortcut hint below */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '8px',
            fontSize: '10px',
            color: 'var(--hint-text)',
            letterSpacing: '0.02em',
          }}
        >
          <kbd style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            padding: '1px 4px',
            borderRadius: '3px',
            background: 'var(--kbd-bg)',
            border: '1px solid var(--kbd-border)',
            fontSize: '10px',
            lineHeight: '14px',
            fontFamily: 'inherit',
          }}>
            <Command size={9} />Esc
          </kbd>
          {' '}to focus
          <span style={{ margin: '0 8px', color: 'var(--hint-dot)' }}>·</span>
          <span>Enter to send</span>
        </div>
      </div>
    </div>
  );
}

function IconButton({
  disabled,
  title,
  isMono,
  children,
}: {
  disabled?: boolean;
  title: string;
  isMono?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={disabled}
      title={title}
      style={{
        width: '28px',
        height: '28px',
        borderRadius: '6px',
        border: 'none',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: disabled ? 'var(--icon-btn-color-disabled)' : 'var(--icon-btn-color)',
        transition: 'all 0.15s ease',
        ...(isMono ? { fontWeight: 500, fontSize: '15px', fontFamily: 'monospace' } : {}),
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = 'var(--icon-btn-hover)';
          e.currentTarget.style.color = 'var(--icon-btn-color-hover)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.color = disabled ? 'var(--icon-btn-color-disabled)' : 'var(--icon-btn-color)';
      }}
    >
      {children}
    </button>
  );
}
