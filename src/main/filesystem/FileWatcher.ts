import { EventEmitter } from 'events';
import * as chokidar from 'chokidar';

export interface FileChangeEvent {
  type: 'add' | 'change' | 'unlink' | 'addDir' | 'unlinkDir';
  path: string;
}

export class FileWatcher extends EventEmitter {
  private watcher: chokidar.FSWatcher | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingChanges: FileChangeEvent[] = [];

  watch(directory: string): void {
    this.close();

    this.watcher = chokidar.watch(directory, {
      ignored: [
        /(^|[\/\\])\../, // hidden files
        '**/node_modules/**',
        '**/.git/**',
      ],
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 50,
      },
    });

    const handleEvent = (type: FileChangeEvent['type'], filePath: string) => {
      this.pendingChanges.push({ type, path: filePath });
      this.scheduleBatchEmit();
    };

    this.watcher
      .on('add', (p) => handleEvent('add', p))
      .on('change', (p) => handleEvent('change', p))
      .on('unlink', (p) => handleEvent('unlink', p))
      .on('addDir', (p) => handleEvent('addDir', p))
      .on('unlinkDir', (p) => handleEvent('unlinkDir', p))
      .on('error', (err) => this.emit('error', err));
  }

  private scheduleBatchEmit(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      const changes = [...this.pendingChanges];
      this.pendingChanges = [];
      this.emit('changes', changes);
    }, 150);
  }

  close(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    this.pendingChanges = [];
  }
}
