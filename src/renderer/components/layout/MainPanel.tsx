import { MessageSquare } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';
import { useFileStore } from '../../stores/fileStore';
import { useUIStore } from '../../stores/uiStore';
import { ConversationView } from '../conversation/ConversationView';
import { TabBar } from '../editor/TabBar';
import { CodeView } from '../editor/CodeView';

export function MainPanel() {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const openFiles = useFileStore((s) => s.openFiles);
  const activePanelTab = useUIStore((s) => s.activePanelTab);

  const hasContent = activeSessionId || openFiles.length > 0;

  if (!hasContent) {
    return <WelcomePanel />;
  }

  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      <TabBar />
      <div className="flex-1 min-h-0">
        {activePanelTab === 'conversation' && activeSessionId ? (
          <ConversationView />
        ) : activePanelTab === 'code' ? (
          <CodeView />
        ) : activeSessionId ? (
          <ConversationView />
        ) : (
          <CodeView />
        )}
      </div>
    </div>
  );
}

function WelcomePanel() {
  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      {/* Tab bar */}
      <div className="h-9 flex items-center shrink-0 border-b border-[var(--border)] bg-[var(--card)]">
        <div className="flex items-center gap-1.5 px-4 h-full border-b-2 border-b-[var(--primary)] text-[11px] text-[var(--foreground)]">
          <MessageSquare size={12} />
          <span>Welcome</span>
        </div>
      </div>

      {/* Welcome content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="max-w-md text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--muted)] flex items-center justify-center mx-auto mb-4">
            <MessageSquare size={24} className="text-[var(--primary)]" />
          </div>
          <h2 className="text-lg font-semibold mb-1.5">Claude Client</h2>
          <p className="text-sm text-[var(--muted-foreground)] mb-6 leading-relaxed">
            Visual interface for Claude Code with
            <br />
            multi-agent teams and file management
          </p>
          <div className="grid grid-cols-2 gap-2.5 text-left">
            <WelcomeCard title="New Session" desc="Start a conversation" shortcut="Cmd+N" />
            <WelcomeCard title="New Team" desc="Create agent team" shortcut="Cmd+Shift+N" />
            <WelcomeCard title="Open Folder" desc="Browse files" shortcut="Cmd+O" />
            <WelcomeCard title="Resume" desc="Continue previous session" shortcut="Cmd+R" />
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomeCard({ title, desc, shortcut }: { title: string; desc: string; shortcut: string }) {
  return (
    <div className="flex flex-col gap-0.5 p-2.5 rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] cursor-pointer transition-colors group">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
          {title}
        </span>
        <kbd className="text-[9px] px-1 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)] font-mono border border-[var(--border)]">
          {shortcut}
        </kbd>
      </div>
      <span className="text-[10px] text-[var(--muted-foreground)]">{desc}</span>
    </div>
  );
}
