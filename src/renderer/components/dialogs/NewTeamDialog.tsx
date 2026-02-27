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

  const handleSelectDir = () => {
    // Will call IPC dialog:openDir in integration phase
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !workingDirectory) return;
    onCreate({ name, workingDirectory, templateId: selectedTemplate });
    onClose();
  };

  return (
    <DialogOverlay title="New Team" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Team name */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
            Team Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Refactor Auth"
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

        {/* Template selection */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
            Template
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((template) => {
              const Icon = template.icon;
              const isSelected = selectedTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedTemplate(template.id)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-colors text-center',
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                      : 'border-[var(--border)] hover:bg-[var(--muted)]'
                  )}
                >
                  <Icon size={18} className={isSelected ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
                  <span className="text-[11px] font-medium">{template.name}</span>
                  <span className="text-[9px] text-[var(--muted-foreground)] leading-tight">{template.description}</span>
                </button>
              );
            })}
          </div>
          {/* Roles preview */}
          <div className="flex flex-wrap gap-1 pt-1">
            {TEMPLATES.find((t) => t.id === selectedTemplate)?.roles.map((role) => (
              <span
                key={role}
                className="px-2 py-0.5 text-[10px] rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]"
              >
                {role}
              </span>
            ))}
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
            disabled={!name || !workingDirectory}
            className="px-4 py-2 text-xs rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            Create Team
          </button>
        </div>
      </form>
    </DialogOverlay>
  );
}
