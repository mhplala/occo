import { FilePlus, FolderPlus, RefreshCw, ChevronsDownUp } from 'lucide-react';

interface FileTreeToolbarProps {
  onNewFile?: () => void;
  onNewFolder?: () => void;
  onRefresh?: () => void;
  onCollapseAll?: () => void;
}

export function FileTreeToolbar({ onNewFile, onNewFolder, onRefresh, onCollapseAll }: FileTreeToolbarProps) {
  return (
    <div className="flex items-center gap-0.5">
      <ToolbarButton icon={FilePlus} title="New File" onClick={onNewFile} />
      <ToolbarButton icon={FolderPlus} title="New Folder" onClick={onNewFolder} />
      <ToolbarButton icon={RefreshCw} title="Refresh" onClick={onRefresh} />
      <ToolbarButton icon={ChevronsDownUp} title="Collapse All" onClick={onCollapseAll} />
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  title,
  onClick,
}: {
  icon: typeof FilePlus;
  title: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
    >
      <Icon size={14} />
    </button>
  );
}
