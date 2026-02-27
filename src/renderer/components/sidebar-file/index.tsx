import { Files, ChevronDown, RefreshCw, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FileTreeNode } from './FileTreeNode';
import { FileIcon } from './FileIcon';
import { useFileStore } from '../../stores/fileStore';

export function SidebarFile() {
  const fileTree = useFileStore((s) => s.fileTree);
  const openFiles = useFileStore((s) => s.openFiles);
  const activeFilePath = useFileStore((s) => s.activeFilePath);
  const setActiveFile = useFileStore((s) => s.setActiveFile);
  const closeFile = useFileStore((s) => s.closeFile);
  const workingDirectory = useFileStore((s) => s.workingDirectory);

  return (
    <div className="h-full flex flex-col bg-[var(--card)] select-none">
      {/* Toolbar */}
      <div className="h-10 flex items-center justify-between px-3 border-b border-[var(--border)] shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          Explorer
        </span>
        <button
          className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
          title="Refresh"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Open Editors section */}
        {openFiles.length > 0 && (
          <div className="py-0.5">
            <div className="flex items-center gap-1 px-3 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              <ChevronDown size={10} className="shrink-0" />
              Open Editors
            </div>
            <div>
              {openFiles.map((filePath) => {
                const name = filePath.split('/').pop() ?? filePath;
                const isActive = filePath === activeFilePath;
                return (
                  <div
                    key={filePath}
                    className={cn(
                      'flex items-center h-[22px] px-3 pl-5 text-[12px] cursor-pointer hover:bg-[var(--muted)] transition-colors group',
                      isActive && 'bg-[var(--muted)]'
                    )}
                  >
                    <button
                      onClick={() => setActiveFile(filePath)}
                      className="flex items-center gap-1.5 flex-1 min-w-0 text-left"
                    >
                      <FileIcon name={name} size={13} />
                      <span className={cn('truncate', isActive && 'text-[var(--primary)]')}>{name}</span>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); closeFile(filePath); }}
                      className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--border)] transition-all"
                    >
                      <X size={10} className="text-[var(--muted-foreground)]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* File Tree section */}
        <div className="py-0.5">
          <div className="flex items-center gap-1 px-3 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <ChevronDown size={10} className="shrink-0" />
            {workingDirectory ? workingDirectory.split('/').pop() : 'Workspace'}
          </div>
          {fileTree ? (
            <div>
              {fileTree.children
                ? [...fileTree.children]
                    .sort((a, b) => {
                      if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
                      return a.name.localeCompare(b.name);
                    })
                    .map((child) => (
                      <FileTreeNode key={child.path} node={child} depth={1} />
                    ))
                : null}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pt-10 pb-8 px-4 text-center">
              <Files size={28} className="text-[var(--muted-foreground)] mb-2 opacity-30" />
              <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                Open a folder to start
                <br />
                browsing files
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
