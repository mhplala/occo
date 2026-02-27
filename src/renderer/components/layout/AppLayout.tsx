import { Group, Panel, Separator } from 'react-resizable-panels';
import { SidebarFile } from './SidebarFile';
import { SidebarAgent } from './SidebarAgent';
import { MainPanel } from './MainPanel';
import { StatusBar } from './StatusBar';

function ResizeHandle() {
  return (
    <Separator className="w-[1px] bg-[var(--border)] hover:bg-[var(--primary)] active:bg-[var(--primary)] transition-colors data-[resize-handle-active]:bg-[var(--primary)]" />
  );
}

export function AppLayout() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      {/* Draggable region for macOS traffic lights */}
      <div
        className="h-10 shrink-0 bg-[var(--card)] border-b border-[var(--border)]"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      />

      {/* Main content area */}
      <Group direction="horizontal" className="flex-1">
        <Panel defaultSize={14} minSize={10} maxSize={25} order={1}>
          <SidebarFile />
        </Panel>

        <ResizeHandle />

        <Panel defaultSize={17} minSize={12} maxSize={28} order={2}>
          <SidebarAgent />
        </Panel>

        <ResizeHandle />

        <Panel minSize={40} order={3}>
          <MainPanel />
        </Panel>
      </Group>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
