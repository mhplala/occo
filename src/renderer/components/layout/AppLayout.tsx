import { SidebarFile } from './SidebarFile';
import { SidebarAgent } from './SidebarAgent';
import { MainPanel } from './MainPanel';
import { StatusBar } from './StatusBar';
import { useUIStore } from '../../stores/uiStore';

export function AppLayout() {
  const showFileTree = useUIStore((s) => s.isSidebarFileVisible);
  const showAgentList = useUIStore((s) => s.isSidebarAgentVisible);

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      background: 'var(--background)',
    }}>
      {/* macOS Title Bar */}
      <div
        className="drag-region"
        style={{
          height: '40px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '16px',
          paddingRight: '16px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'linear-gradient(180deg, var(--chrome-from) 0%, var(--chrome-to) 100%)',
        }}
      >
        {/* Traffic light spacer (macOS) */}
        <div style={{ width: '70px', flexShrink: 0 }} />
        {/* App title */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{
            fontSize: '11px',
            fontWeight: 500,
            color: 'var(--text-tertiary)',
            letterSpacing: '0.02em',
          }}>
            Claude Client
          </span>
        </div>
        <div style={{ width: '70px', flexShrink: 0 }} />
      </div>

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'row', minHeight: 0 }}>
        {/* Agent Sidebar */}
        {showAgentList && (
          <div style={{
            width: '240px',
            flexShrink: 0,
            overflow: 'hidden',
            background: 'var(--sidebar-bg)',
            borderRight: '1px solid var(--border)',
          }}>
            <SidebarAgent />
          </div>
        )}

        {/* File Sidebar */}
        {showFileTree && (
          <div style={{
            width: '220px',
            flexShrink: 0,
            overflow: 'hidden',
            background: 'var(--sidebar-bg)',
            borderRight: '1px solid var(--border)',
          }}>
            <SidebarFile />
          </div>
        )}

        {/* Main Panel */}
        <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
          <MainPanel />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
