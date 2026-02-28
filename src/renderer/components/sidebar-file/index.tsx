import { Files, ChevronDown, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FileTreeNode } from './FileTreeNode';
import { FileIcon } from './FileIcon';
import { FileTreeToolbar } from './FileTreeToolbar';
import { useFileTree } from '../../hooks/useFileTree';
import { useFileStore } from '../../stores/fileStore';

export function SidebarFile() {
  const { fileTree, openFiles, activeFilePath, workingDirectory, refresh } = useFileTree();
  const setActiveFile = useFileStore((s) => s.setActiveFile);
  const closeFile = useFileStore((s) => s.closeFile);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', userSelect: 'none', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', flexShrink: 0 }}>
        <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
          Explorer
        </span>
        <FileTreeToolbar onRefresh={refresh} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 6px' }}>
        {/* Open Editors section */}
        {openFiles.length > 0 && (
          <div style={{ paddingTop: '4px', paddingBottom: '4px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 6px 4px',
              fontSize: '10px',
              fontWeight: 600,
              textTransform: 'uppercase' as const,
              letterSpacing: '0.05em',
              color: 'var(--text-tertiary)',
            }}>
              <ChevronDown size={10} style={{ flexShrink: 0, color: 'var(--text-tertiary)' }} />
              Open Editors
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
              {openFiles.map((filePath) => {
                const name = filePath.split('/').pop() ?? filePath;
                const isActive = filePath === activeFilePath;
                return (
                  <div
                    key={filePath}
                    className={cn(
                      'group',
                      isActive
                        ? 'bg-[var(--sidebar-active)] text-[var(--foreground)]'
                        : 'hover:bg-[var(--sidebar-hover)] text-[var(--muted-foreground)]'
                    )}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      height: '26px',
                      paddingLeft: '24px',
                      paddingRight: '8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      borderRadius: '5px',
                      transition: 'background 0.15s',
                    }}
                  >
                    <button
                      onClick={() => setActiveFile(filePath)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flex: 1,
                        minWidth: 0,
                        textAlign: 'left',
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: 'inherit',
                        fontSize: 'inherit',
                      }}
                    >
                      <FileIcon name={name} size={13} />
                      <span style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: isActive ? 500 : 400,
                        color: isActive ? 'var(--foreground)' : 'inherit',
                      }}>{name}</span>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); closeFile(filePath); }}
                      className="opacity-0 group-hover:opacity-100 hover:bg-[var(--muted)]"
                      style={{
                        padding: '2px',
                        borderRadius: '3px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        lineHeight: 0,
                        transition: 'opacity 0.15s',
                      }}
                    >
                      <X size={10} style={{ color: 'var(--muted-foreground)' }} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* File Tree section */}
        <div style={{ paddingTop: '4px', paddingBottom: '4px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 6px 4px',
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase' as const,
            letterSpacing: '0.05em',
            color: 'var(--text-tertiary)',
          }}>
            <ChevronDown size={10} style={{ flexShrink: 0, color: 'var(--text-tertiary)' }} />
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
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: '40px',
              paddingBottom: '32px',
              paddingLeft: '16px',
              paddingRight: '16px',
              textAlign: 'center',
            }}>
              <Files size={24} style={{ color: 'var(--text-quaternary)', marginBottom: '8px' }} />
              <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
                Open a folder to browse files
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
