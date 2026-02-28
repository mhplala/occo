import { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

interface ThinkingBlockProps {
  toolName?: string;
  lastEventAt?: number;
}

function formatElapsed(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export function ThinkingBlock({ toolName, lastEventAt }: ThinkingBlockProps) {
  const [elapsed, setElapsed] = useState(0);
  const [sinceLastEvent, setSinceLastEvent] = useState(0);
  const startRef = useRef(Date.now());

  // Reset timer when toolName changes (new activity)
  useEffect(() => {
    startRef.current = Date.now();
    setElapsed(0);
  }, [toolName]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setElapsed(Math.floor((now - startRef.current) / 1000));
      if (lastEventAt) {
        setSinceLastEvent(Math.floor((now - lastEventAt) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lastEventAt]);

  // Tools that spawn sub-agents — expected to be silent for long periods
  const isLongRunningTool = toolName === 'Task' || toolName === 'Bash';
  const staleThreshold = isLongRunningTool ? 120 : 10; // 2 min for Task/Bash, 10s for others

  const label = toolName
    ? `Running ${toolName}...`
    : 'Claude is thinking...';

  const isStale = !isLongRunningTool && sinceLastEvent > staleThreshold;
  // Likely stuck: non-long-running tool with no activity for 60s+
  const isLikelyStuck = !isLongRunningTool && sinceLastEvent > 60;

  // For long-running tools, show a steady blue dot instead of green/yellow
  const dotColor = isLongRunningTool
    ? 'var(--primary, #3b82f6)'
    : isStale
      ? 'var(--status-warning, #f59e0b)'
      : 'var(--status-running, #22c55e)';

  const dotTitle = isLongRunningTool
    ? `Sub-agent working (${formatElapsed(elapsed)})`
    : isStale
      ? `No activity for ${formatElapsed(sinceLastEvent)}`
      : 'Active';

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 14px',
        borderRadius: isLikelyStuck ? '8px 8px 0 0' : '8px',
        background: 'var(--muted)',
        border: '1px solid var(--border)',
        borderBottom: isLikelyStuck ? 'none' : undefined,
      }}>
        <Loader2
          size={13}
          style={{
            color: 'var(--text-tertiary)',
            flexShrink: 0,
            animation: 'spin 1.2s linear infinite',
          }}
        />
        <span style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
        }}>
          {label}
        </span>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginLeft: 'auto',
          fontSize: '11px',
          color: 'var(--text-quaternary)',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {lastEventAt && (
            <span
              title={dotTitle}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: dotColor,
                flexShrink: 0,
              }}
            />
          )}
          {elapsed > 0 && formatElapsed(elapsed)}
        </span>
      </div>
      {isLikelyStuck && (
        <div style={{
          padding: '6px 14px',
          fontSize: '11px',
          color: 'var(--status-warning, #f59e0b)',
          background: 'var(--muted)',
          border: '1px solid var(--border)',
          borderTop: '1px dashed var(--border)',
          borderRadius: '0 0 8px 8px',
        }}>
          No response for {formatElapsed(sinceLastEvent)} — may be stuck. Try clicking Stop then resend.
        </div>
      )}
    </div>
  );
}
