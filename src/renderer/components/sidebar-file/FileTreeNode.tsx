import { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FileIcon } from './FileIcon';
import { useFileStore } from '../../stores/fileStore';
import { useUIStore } from '../../stores/uiStore';
import type { FileNode } from '@shared/types';

interface FileTreeNodeProps {
  node: FileNode;
  depth: number;
}

const GIT_STATUS_COLORS: Record<string, string> = {
  modified: 'text-[var(--status-idle)]',
  untracked: 'text-[var(--status-running)]',
  staged: 'text-[var(--status-running)]',
  deleted: 'text-[var(--status-error)]',
};

const GIT_STATUS_LABELS: Record<string, string> = {
  modified: 'M',
  untracked: 'U',
  staged: 'A',
  deleted: 'D',
};

export function FileTreeNode({ node, depth }: FileTreeNodeProps) {
  const [expanded, setExpanded] = useState(depth === 0);
  const openFile = useFileStore((s) => s.openFile);
  const activeFilePath = useFileStore((s) => s.activeFilePath);

  const isActive = !node.isDirectory && node.path === activeFilePath;

  const handleClick = useCallback(() => {
    if (node.isDirectory) {
      const willExpand = !expanded;
      setExpanded(willExpand);
      if (willExpand && (!node.children || node.children.length === 0)) {
        window.api.fs.readDir(node.path).then((children) => {
          useFileStore.getState().updateNode(node.path, { children });
        }).catch((err) => {
          console.error('Failed to load directory:', err);
        });
      }
    } else {
      openFile(node.path);
      useUIStore.getState().showPreviewPanel();
    }
  }, [node, openFile, expanded]);

  const statusColor = node.gitStatus ? GIT_STATUS_COLORS[node.gitStatus] : '';
  const statusLabel = node.gitStatus ? GIT_STATUS_LABELS[node.gitStatus] : '';

  return (
    <div>
      <button
        onClick={handleClick}
        className={cn(
          'w-full text-left transition-all',
          isActive
            ? 'bg-[var(--sidebar-active)] text-[var(--foreground)]'
            : 'hover:bg-[var(--sidebar-hover)] text-[var(--muted-foreground)]'
        )}
        style={{
          display: 'flex',
          alignItems: 'center',
          height: '26px',
          fontSize: '12px',
          borderRadius: '5px',
          paddingLeft: depth * 12 + 6,
          paddingRight: 8,
          fontWeight: isActive ? 500 : 400,
        }}
      >
        {/* Chevron for directories */}
        <span style={{ width: '16px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {node.isDirectory && (
            expanded
              ? <ChevronDown size={10} style={{ color: 'var(--text-tertiary)' }} />
              : <ChevronRight size={10} style={{ color: 'var(--text-tertiary)' }} />
          )}
        </span>

        {/* Icon */}
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, marginRight: '6px' }}>
          {node.isDirectory ? (
            expanded
              ? <FolderOpen size={14} style={{ color: 'var(--primary)' }} />
              : <Folder size={14} style={{ color: 'var(--text-secondary)' }} />
          ) : (
            <FileIcon name={node.name} />
          )}
        </span>

        {/* Name */}
        <span className={statusColor} style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {node.name}
        </span>

        {/* Git status badge */}
        {statusLabel && (
          <span className={statusColor} style={{ fontSize: '10px', marginLeft: '4px', marginRight: '2px', fontFamily: "'SF Mono', monospace" }}>
            {statusLabel}
          </span>
        )}
      </button>

      {/* Children */}
      {node.isDirectory && expanded && node.children && (
        <div>
          {sortFileNodes(node.children).map((child) => (
            <FileTreeNode key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function sortFileNodes(nodes: FileNode[]): FileNode[] {
  return [...nodes].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
