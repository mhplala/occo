import { describe, it, expect } from 'vitest';
import { CLIParser } from '../session/CLIParser';

describe('CLIParser', () => {
  it('should parse a complete JSON line', () => {
    const parser = new CLIParser();
    const events: unknown[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('{"type":"system","subtype":"init","session_id":"abc"}\n');
    expect(events).toHaveLength(1);
    expect((events[0] as { type: string }).type).toBe('system');
  });

  it('should handle chunked data across multiple feeds', () => {
    const parser = new CLIParser();
    const events: unknown[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('{"type":"sys');
    parser.feed('tem","subtype":"init","session_id":"abc"}\n');
    expect(events).toHaveLength(1);
  });

  it('should handle multiple events in one chunk', () => {
    const parser = new CLIParser();
    const events: unknown[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed(
      '{"type":"system","subtype":"init","session_id":"a"}\n{"type":"result","session_id":"a","duration_ms":100}\n',
    );
    expect(events).toHaveLength(2);
  });

  it('should emit error for invalid JSON', () => {
    const parser = new CLIParser();
    const errors: unknown[] = [];
    parser.on('error', (e) => errors.push(e));

    parser.feed('not json\n');
    expect(errors).toHaveLength(1);
  });

  it('should skip empty lines', () => {
    const parser = new CLIParser();
    const events: unknown[] = [];
    parser.on('event', (e) => events.push(e));

    parser.feed('\n\n{"type":"system","subtype":"init","session_id":"a"}\n\n');
    expect(events).toHaveLength(1);
  });

  it('should reset buffer state', () => {
    const parser = new CLIParser();
    const events: unknown[] = [];
    const errors: unknown[] = [];
    parser.on('event', (e) => events.push(e));
    parser.on('error', (e) => errors.push(e));

    parser.feed('{"type":"sys');
    parser.reset();
    parser.feed('tem","subtype":"init","session_id":"abc"}\n');
    // After reset, the partial data is lost so this line is invalid JSON
    expect(events).toHaveLength(0);
    expect(errors).toHaveLength(1);
  });
});
