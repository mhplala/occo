import { Files, ChevronRight, ChevronDown, RefreshCw } from 'lucide-react';

export function SidebarFile() {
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

      {/* File tree content */}
      <div className="flex-1 overflow-y-auto py-0.5">
        {/* Open Editors section */}
        <div className="px-1">
          <button className="flex items-center gap-1 w-full px-2 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors text-left">
            <ChevronDown size={10} className="shrink-0" />
            Open Editors
          </button>
          <p className="pl-6 pr-2 py-1 text-[11px] text-[var(--muted-foreground)]">
            No open editors
          </p>
        </div>

        {/* Workspace section */}
        <div className="px-1 mt-0.5">
          <button className="flex items-center gap-1 w-full px-2 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors text-left">
            <ChevronRight size={10} className="shrink-0" />
            Workspace
          </button>
        </div>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center pt-12 pb-8 px-4 text-center">
          <Files size={28} className="text-[var(--muted-foreground)] mb-2 opacity-30" />
          <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
            Open a folder to start
            <br />
            browsing files
          </p>
        </div>
      </div>
    </div>
  );
}
