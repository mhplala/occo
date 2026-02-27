import { X, MessageSquare } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useFileStore } from '../../stores/fileStore';
import { useSessionStore } from '../../stores/sessionStore';
import { useUIStore } from '../../stores/uiStore';
import { FileIcon } from '../sidebar-file/FileIcon';

export function TabBar() {
  const openFiles = useFileStore((s) => s.openFiles);
  const activeFilePath = useFileStore((s) => s.activeFilePath);
  const setActiveFile = useFileStore((s) => s.setActiveFile);
  const closeFile = useFileStore((s) => s.closeFile);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const session = useSessionStore((s) =>
    activeSessionId ? s.sessions.get(activeSessionId) : undefined
  );
  const activePanelTab = useUIStore((s) => s.activePanelTab);
  const setActivePanelTab = useUIStore((s) => s.setActivePanelTab);

  return (
    <div className="h-9 flex items-center shrink-0 border-b border-[var(--border)] bg-[var(--card)] overflow-x-auto">
      {/* Conversation tab (if session active) */}
      {activeSessionId && (
        <button
          onClick={() => setActivePanelTab('conversation')}
          className={cn(
            'flex items-center gap-1.5 px-3 h-full text-[11px] border-r border-[var(--border)] shrink-0 transition-colors',
            activePanelTab === 'conversation'
              ? 'border-b-2 border-b-[var(--primary)] text-[var(--foreground)]'
              : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          )}
        >
          <MessageSquare size={12} />
          <span className="truncate max-w-[120px]">{session?.info.name ?? 'Chat'}</span>
        </button>
      )}

      {/* File tabs */}
      {openFiles.map((filePath) => {
        const name = filePath.split('/').pop() ?? filePath;
        const isActive = activePanelTab === 'code' && filePath === activeFilePath;
        return (
          <div
            key={filePath}
            className={cn(
              'flex items-center gap-1.5 px-3 h-full text-[11px] border-r border-[var(--border)] shrink-0 group',
              isActive
                ? 'border-b-2 border-b-[var(--primary)] text-[var(--foreground)]'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            )}
          >
            <button
              onClick={() => {
                setActiveFile(filePath);
                setActivePanelTab('code');
              }}
              className="flex items-center gap-1.5"
            >
              <FileIcon name={name} size={12} />
              <span className="truncate max-w-[100px]">{name}</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); closeFile(filePath); }}
              className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--border)] transition-all"
            >
              <X size={10} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
