import { useEffect } from 'react';
import { X, PanelRightClose } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';
import { useUIStore } from '../../stores/uiStore';
import { FileIcon } from '../sidebar-file/FileIcon';
import { CodeView } from './CodeView';

export function PreviewPanel() {
  const openFiles = useFileStore((s) => s.openFiles);
  const activeFilePath = useFileStore((s) => s.activeFilePath);
  const setActiveFile = useFileStore((s) => s.setActiveFile);
  const closeFile = useFileStore((s) => s.closeFile);

  // Auto-hide panel when last file is closed
  useEffect(() => {
    if (openFiles.length === 0) {
      useUIStore.getState().hidePreviewPanel();
    }
  }, [openFiles.length]);

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--background)',
      borderLeft: '1px solid var(--border)',
    }}>
      {/* File Tab Bar */}
      <div style={{
        height: '36px',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        borderBottom: '1px solid var(--border)',
        background: 'var(--card)',
      }}>
        {/* Close panel button — left side */}
        <button
          onClick={() => useUIStore.getState().hidePreviewPanel()}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '100%',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: 'var(--text-quaternary)',
            flexShrink: 0,
            transition: 'color 0.15s',
          }}
          className="hover:bg-[var(--muted)] hover:text-[var(--text-secondary)]"
          title="Close preview panel"
        >
          <PanelRightClose size={13} />
        </button>

        {/* Divider */}
        <div style={{ width: '1px', height: '16px', background: 'var(--border)', flexShrink: 0 }} />

        {/* Tabs */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', overflowX: 'auto', minWidth: 0 }}>
          {openFiles.map((filePath) => {
            const name = filePath.split('/').pop() ?? filePath;
            const isActive = filePath === activeFilePath;
            return (
              <div
                key={filePath}
                className="group"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '0 10px',
                  height: '100%',
                  fontSize: '11px',
                  flexShrink: 0,
                  fontWeight: isActive ? 500 : 400,
                  borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                  background: isActive ? 'var(--background)' : 'transparent',
                  color: isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
                onClick={() => setActiveFile(filePath)}
              >
                <FileIcon name={name} size={12} />
                <span style={{
                  maxWidth: '140px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {name}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); closeFile(filePath); }}
                  className="rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--muted)] transition-all"
                  style={{
                    padding: '2px',
                    lineHeight: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    color: 'inherit',
                  }}
                >
                  <X size={10} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* File Content */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <CodeView />
      </div>
    </div>
  );
}
