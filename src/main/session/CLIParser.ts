import { EventEmitter } from 'events';
import type { CLIEvent } from '../../shared/types';

export class CLIParser extends EventEmitter {
  private buffer = '';

  feed(chunk: string): void {
    this.buffer += chunk;
    const lines = this.buffer.split('\n');
    // Keep the last incomplete line in buffer
    this.buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const event: CLIEvent = JSON.parse(trimmed);
        this.emit('event', event);
      } catch {
        this.emit('error', new Error(`Failed to parse: ${trimmed}`));
      }
    }
  }

  reset(): void {
    this.buffer = '';
  }
}
