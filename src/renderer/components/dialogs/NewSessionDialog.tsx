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

  const handleSelectDir = () => {
    // Will call IPC dialog:openDir in integration phase
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workingDirectory) return;
    onCreate({ name: name || 'New Session', workingDirectory });
    onClose();
  };

  return (
    <DialogOverlay title="New Session" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Session name */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
            Session Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Optional"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>

        {/* Working directory */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
            Working Directory
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={workingDirectory}
              onChange={(e) => setWorkingDirectory(e.target.value)}
              placeholder="/path/to/project"
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
            />
            <button
              type="button"
              onClick={handleSelectDir}
              className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)] transition-colors"
              title="Browse"
            >
              <FolderOpen size={14} className="text-[var(--muted-foreground)]" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!workingDirectory}
            className="px-4 py-2 text-xs rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            Create Session
          </button>
        </div>
      </form>
    </DialogOverlay>
  );
}
