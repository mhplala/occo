import { useState } from 'react';
import { FolderOpen, Users, Code, Bug, Wrench } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DialogOverlay } from './DialogOverlay';

interface TeamTemplate {
  id: string;
  name: string;
  icon: typeof Users;
  description: string;
  roles: string[];
}

const TEMPLATES: TeamTemplate[] = [
  {
    id: 'fullstack',
    name: 'Full-Stack Dev',
    icon: Code,
    description: 'Frontend, backend, and testing',
    roles: ['team-lead', 'frontend-dev', 'backend-dev', 'tester'],
  },
  {
    id: 'bugfix',
    name: 'Bug Fix',
    icon: Bug,
    description: 'Investigate and fix issues',
    roles: ['team-lead', 'investigator', 'fixer'],
  },
  {
    id: 'custom',
    name: 'Custom',
    icon: Wrench,
    description: 'Define your own roles',
    roles: ['team-lead'],
  },
];

interface NewTeamDialogProps {
  onClose: () => void;
  onCreate: (config: { name: string; workingDirectory: string; templateId: string }) => void;
}

export function NewTeamDialog({ onClose, onCreate }: NewTeamDialogProps) {
  const [name, setName] = useState('');
  const [workingDirectory, setWorkingDirectory] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('fullstack');

  const handleSelectDir = async () => {
    const dir = await window.api.dialog.openDir();
    if (dir) setWorkingDirectory(dir);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !workingDirectory) return;
    onCreate({ name, workingDirectory, templateId: selectedTemplate });
    onClose();
  };

  return (
    <DialogOverlay title="New Team" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Team name */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.05em]">
            Team Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Refactor Auth"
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

        {/* Template selection */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.05em]">
            Template
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {TEMPLATES.map((template) => {
              const Icon = template.icon;
              const isSelected = selectedTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedTemplate(template.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 px-2 py-2 rounded border transition-all text-center',
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary-muted)]'
                      : 'border-[var(--border)] hover:bg-[var(--muted)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <div className={cn(
                    'w-6 h-6 rounded flex items-center justify-center',
                    isSelected ? 'bg-[var(--primary-muted)]' : 'bg-[var(--muted)]'
                  )}>
                    <Icon size={13} className={isSelected ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
                  </div>
                  <span className="text-[10px] font-medium">{template.name}</span>
                  <span className="text-[9px] text-[var(--text-tertiary)] leading-tight">{template.description}</span>
                </button>
              );
            })}
          </div>
          {/* Roles preview */}
          <div className="flex flex-wrap gap-1 pt-0.5">
            {TEMPLATES.find((t) => t.id === selectedTemplate)?.roles.map((role) => (
              <span
                key={role}
                className="px-1.5 py-0.5 text-[9px] rounded bg-[var(--muted)] text-[var(--muted-foreground)] font-medium"
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-7 px-3 text-[11px] font-medium rounded border border-[var(--border)] hover:bg-[var(--muted)] transition-colors text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name || !workingDirectory}
            className="h-7 px-3 text-[11px] font-medium rounded bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Create Team
          </button>
        </div>
      </form>
    </DialogOverlay>
  );
}
