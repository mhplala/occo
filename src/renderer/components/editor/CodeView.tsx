import { FileCode } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';

export function CodeView() {
  const activeFilePath = useFileStore((s) => s.activeFilePath);

  if (!activeFilePath) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-[var(--muted-foreground)]">
        Select a file to view
      </div>
    );
  }

  const fileName = activeFilePath.split('/').pop() ?? activeFilePath;

  // Placeholder until Monaco is integrated
  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 px-4 py-1.5 text-[11px] text-[var(--muted-foreground)] border-b border-[var(--border)] bg-[var(--card)]">
        <span>{activeFilePath}</span>
      </div>

      {/* Monaco placeholder */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
        <FileCode size={32} className="text-[var(--muted-foreground)] mb-3 opacity-30" />
        <p className="text-sm text-[var(--muted-foreground)] mb-1">{fileName}</p>
        <p className="text-xs text-[var(--muted-foreground)] opacity-60">
          Monaco Editor will be integrated here
        </p>
      </div>
    </div>
  );
}
