import { MessageSquare, Plus, Users, FolderOpen, Keyboard, Sparkles } from 'lucide-react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { useSessionStore } from '../../stores/sessionStore';
import { useFileStore } from '../../stores/fileStore';
import { useUIStore } from '../../stores/uiStore';
import { ConversationView } from '../conversation/ConversationView';
import { PreviewPanel } from '../editor/PreviewPanel';
import { getOpenDialog } from '../../App';

export function MainPanel() {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const openFiles = useFileStore((s) => s.openFiles);
  const isPreviewVisible = useUIStore((s) => s.isPreviewPanelVisible);

  const hasContent = activeSessionId || openFiles.length > 0;

  if (!hasContent) {
    return <WelcomePanel />;
  }

  // No session but files open — show preview only
  if (!activeSessionId) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
        <PreviewPanel />
      </div>
    );
  }

  // Session active — conversation with optional preview side-by-side
  return (
    <div style={{ height: '100%', background: 'var(--background)' }}>
      {isPreviewVisible ? (
        <Group orientation="horizontal">
          <Panel minSize={35} defaultSize={55}>
            <ConversationView />
          </Panel>
          <Separator className="panel-resize-handle" />
          <Panel minSize={20} defaultSize={45}>
            <PreviewPanel />
          </Panel>
        </Group>
      ) : (
        <ConversationView />
      )}
    </div>
  );
}

function WelcomePanel() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      {/* Welcome content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
      }}>
        <div style={{ maxWidth: '400px', textAlign: 'center' }} className="animate-fade-in">
          {/* Logo mark */}
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            background: 'linear-gradient(135deg, hsl(24, 90%, 58%) 0%, hsl(16, 85%, 50%) 100%)',
            boxShadow: '0 4px 16px hsl(24, 90%, 58%, 0.2)',
          }}>
            <MessageSquare size={22} style={{ color: 'white' }} />
          </div>

          <h1 style={{
            fontSize: '16px',
            fontWeight: 600,
            color: 'var(--foreground)',
            marginBottom: '4px',
            letterSpacing: '-0.01em',
          }}>
            Claude Client
          </h1>
          <p style={{
            fontSize: '12px',
            color: 'var(--text-tertiary)',
            marginBottom: '24px',
            lineHeight: 1.5,
            maxWidth: '260px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}>
            Multi-agent development environment powered by Claude Code
          </p>

          {/* Action list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left', width: '240px', margin: '0 auto' }}>
            <ActionItem icon={Plus} title="New Session" shortcut="⌘N" onClick={() => getOpenDialog()('new-session')} />
            <ActionItem icon={Users} title="New Team" shortcut="⇧⌘N" onClick={() => getOpenDialog()('new-team')} />
            <ActionItem icon={FolderOpen} title="Open Folder" shortcut="⌘O" onClick={() => {
              window.api.dialog.openDir().then((dir) => {
                if (dir) useFileStore.getState().setWorkingDirectory(dir);
              });
            }} />
            <ActionItem icon={Keyboard} title="Toggle Sidebar" shortcut="⌘B" onClick={() => useUIStore.getState().toggleSidebarFile()} />
          </div>

          {/* Hint */}
          <p style={{
            fontSize: '10px',
            color: 'var(--text-quaternary)',
            marginTop: '32px',
          }}>
            Press Cmd+N to get started quickly
          </p>
        </div>
      </div>
    </div>
  );
}

function ActionItem({
  icon: Icon,
  title,
  shortcut,
  onClick,
}: {
  icon: typeof Plus;
  title: string;
  shortcut: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        height: '34px',
        padding: '0 10px',
        borderRadius: '6px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        width: '100%',
        transition: 'background 0.15s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--card-hover)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      <Icon size={14} style={{ color: 'var(--text-quaternary)', flexShrink: 0 }} />
      <span style={{ flex: 1, textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)' }}>{title}</span>
      <span style={{ fontSize: '11px', fontFamily: "'SF Mono', monospace", color: 'var(--text-quaternary)' }}>{shortcut}</span>
    </button>
  );
}
