import { useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { DialogOverlay } from './DialogOverlay';

interface NewSessionDialogProps {
  onClose: () => void;
  onCreate: (config: { name: string; workingDirectory: string }) => void;
}

export function NewSessionDialog({ onClose, onCreate }: NewSessionDialogProps) {
  const [name, setName] = useState('');
  const [workingDirectory, setWorkingDirectory] = useState('');

  const handleSelectDir = async () => {
    const dir = await window.api.dialog.openDir();
    if (dir) {
      setWorkingDirectory(dir);
      if (!name) setName(dir.split('/').pop() ?? 'New Session');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workingDirectory) return;
    onCreate({ name: name || 'New Session', workingDirectory });
    onClose();
  };

  return (
    <DialogOverlay title="New Session" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Session name */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.05em]">
            Session Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Optional"
            autoFocus
            className="w-full h-8 px-2.5 text-[12px] rounded border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--text-quaternary)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
          />
        </div>

        {/* Working directory */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.05em]">
            Working Directory
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={workingDirectory}
              onChange={(e) => setWorkingDirectory(e.target.value)}
              placeholder="/path/to/project"
              className="flex-1 h-8 px-2.5 text-[12px] rounded border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--text-quaternary)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
            />
            <button
              type="button"
              onClick={handleSelectDir}
              className="h-8 w-8 flex items-center justify-center rounded border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] transition-colors shrink-0"
              title="Browse"
            >
              <FolderOpen size={13} className="text-[var(--muted-foreground)]" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end" style={{ gap: 8, paddingTop: 4 }}>
          <button
            type="button"
            onClick={onClose}
            className="border border-[var(--border)] hover:bg-[var(--muted)] transition-colors text-[var(--text-secondary)]"
            style={{ height: 28, paddingLeft: 12, paddingRight: 12, fontSize: 11, fontWeight: 500, borderRadius: 4 }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!workingDirectory}
            className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            style={{ height: 28, paddingLeft: 12, paddingRight: 12, fontSize: 11, fontWeight: 500, borderRadius: 4 }}
          >
            Create Session
          </button>
        </div>
      </form>
    </DialogOverlay>
  );
}
