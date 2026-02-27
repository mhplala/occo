import { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FileIcon } from './FileIcon';
import { useFileStore } from '../../stores/fileStore';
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
      setExpanded((e) => !e);
    } else {
      openFile(node.path);
    }
  }, [node, openFile]);

  const statusColor = node.gitStatus ? GIT_STATUS_COLORS[node.gitStatus] : '';
  const statusLabel = node.gitStatus ? GIT_STATUS_LABELS[node.gitStatus] : '';

  return (
    <div>
      <button
        onClick={handleClick}
        className={cn(
          'flex items-center w-full text-left h-[22px] text-[12px] hover:bg-[var(--muted)] transition-colors',
          isActive && 'bg-[var(--muted)] text-[var(--primary)]'
        )}
        style={{ paddingLeft: depth * 12 + 4 }}
      >
        {/* Chevron for directories */}
        <span className="w-4 shrink-0 flex items-center justify-center">
          {node.isDirectory && (
            expanded
              ? <ChevronDown size={12} className="text-[var(--muted-foreground)]" />
              : <ChevronRight size={12} className="text-[var(--muted-foreground)]" />
          )}
        </span>

        {/* Icon */}
        <span className="mr-1.5 flex items-center">
          {node.isDirectory ? (
            expanded
              ? <FolderOpen size={14} className="text-[var(--status-idle)]" />
              : <Folder size={14} className="text-[var(--muted-foreground)]" />
          ) : (
            <FileIcon name={node.name} />
          )}
        </span>

        {/* Name */}
        <span className={cn('truncate flex-1', statusColor)}>
          {node.name}
        </span>

        {/* Git status badge */}
        {statusLabel && (
          <span className={cn('text-[10px] mr-2 font-mono', statusColor)}>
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
