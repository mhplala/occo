import { useCallback, useRef, useState } from 'react';
import { SidebarFile } from './SidebarFile';
import { SidebarAgent } from './SidebarAgent';
import { MainPanel } from './MainPanel';
import { StatusBar } from './StatusBar';

const MIN_SIDEBAR_FILE = 140;
const MAX_SIDEBAR_FILE = 400;
const DEFAULT_SIDEBAR_FILE = 200;

const MIN_SIDEBAR_AGENT = 180;
const MAX_SIDEBAR_AGENT = 420;
const DEFAULT_SIDEBAR_AGENT = 240;

function ResizeDivider({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return (
    <div
      className="w-[3px] cursor-col-resize bg-transparent hover:bg-[var(--primary)] active:bg-[var(--primary)] transition-colors duration-150 flex-shrink-0"
      onMouseDown={onMouseDown}
    />
  );
}

export function AppLayout() {
  const [fileWidth, setFileWidth] = useState(DEFAULT_SIDEBAR_FILE);
  const [agentWidth, setAgentWidth] = useState(DEFAULT_SIDEBAR_AGENT);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<'file' | 'agent' | null>(null);

  const handleMouseDown = useCallback((panel: 'file' | 'agent') => {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      draggingRef.current = panel;

      const startX = e.clientX;
      const startFileWidth = fileWidth;
      const startAgentWidth = agentWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientX - startX;

        if (draggingRef.current === 'file') {
          const newWidth = Math.min(MAX_SIDEBAR_FILE, Math.max(MIN_SIDEBAR_FILE, startFileWidth + delta));
          setFileWidth(newWidth);
        } else if (draggingRef.current === 'agent') {
          const newWidth = Math.min(MAX_SIDEBAR_AGENT, Math.max(MIN_SIDEBAR_AGENT, startAgentWidth + delta));
          setAgentWidth(newWidth);
        }
      };

      const handleMouseUp = () => {
        draggingRef.current = null;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    };
  }, [fileWidth, agentWidth]);

  return (
    <div ref={containerRef} className="h-screen w-screen flex flex-col overflow-hidden">
      {/* Draggable region for macOS traffic lights */}
      <div className="h-10 flex-shrink-0 bg-[var(--card)] border-b border-[var(--border)]" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* File Tree Sidebar */}
        <div className="flex-shrink-0 overflow-hidden" style={{ width: fileWidth }}>
          <SidebarFile />
        </div>

        <ResizeDivider onMouseDown={handleMouseDown('file')} />

        {/* Agent DM Sidebar */}
        <div className="flex-shrink-0 overflow-hidden" style={{ width: agentWidth }}>
          <SidebarAgent />
        </div>

        <ResizeDivider onMouseDown={handleMouseDown('agent')} />

        {/* Main Panel */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <MainPanel />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
