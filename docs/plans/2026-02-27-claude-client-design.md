# Claude Client 设计文档

## 产品定位

基于 Electron 的 Mac 桌面应用，为 Claude Code CLI 提供可视化界面，支持多 Agent 团队协作和完整的文件管理。

## 关键设计决策

| 决策项 | 选择 | 理由 |
|--------|------|------|
| Agent Team 模式 | 内置 Team 可视化 + 多独立进程编排 | 最灵活 |
| CLI 交互方式 | `--output-format stream-json` | 结构化 JSON，仍使用 CLI 订阅 |
| 文件树 | VS Code 风格完整文件管理 | 用户熟悉 |
| UI 布局 | 双侧边栏（文件树 + Agent DM 列表） | 高频操作同时可见 |
| 对话视图 | 完整展示，工具调用可折叠 | 信息充足且不嘈杂 |
| Agent 列表 | 分组列表（团队组 + 独立会话组） | 层级清晰 |
| 前端框架 | React + TypeScript | 生态最大，Monaco 集成方便 |
| Electron 架构 | Electron Forge + Vite | 现代工具链，官方推荐 |
| 状态管理 | Zustand | 简洁无 boilerplate |
| UI 组件 | shadcn/ui + Tailwind CSS | 快速搭建，风格一致 |

## 核心架构

```
┌─────────────────────────────────────────────┐
│              Renderer (React + TS)           │
│  ┌────────┬──────────┬────────────────────┐  │
│  │文件树   │ Agent列表 │   对话视图          │  │
│  │        │(DM风格)  │   (可折叠详情)      │  │
│  └────────┴──────────┴────────────────────┘  │
│                    ▲ ipcRenderer              │
├────────────────────┼────────────────────────┤
│                    ▼ ipcMain                  │
│              Main Process (Node.js)          │
│  ┌─────────────┬──────────────────────────┐  │
│  │ SessionMgr  │    FileSystemService     │  │
│  │ (管理多个    │    (文件树CRUD、watch)    │  │
│  │  claude进程) │                          │  │
│  └──────┬──────┴──────────────────────────┘  │
│         │ spawn                               │
│    ┌────▼─────┬────────────┬────────────┐    │
│    │claude #1 │ claude #2  │ claude #3  │    │
│    │(leader)  │ (dev)      │ (tester)   │    │
│    └──────────┴────────────┴────────────┘    │
└─────────────────────────────────────────────┘
```

## Main 进程设计

### SessionManager

管理所有 Claude CLI 进程的生命周期。

```typescript
interface Session {
  id: string;
  type: 'standalone' | 'team-member';
  teamId?: string;
  role?: string;
  process: ChildProcess;
  status: 'running' | 'idle' | 'stopped';
  conversationId?: string;
}
```

关键职责：
- **启动会话**：`spawn('claude', ['--output-format', 'stream-json', '--verbose'])`，监听 stdout 逐行解析 JSON 事件
- **发送消息**：通过 stdin 向进程写入用户输入
- **恢复会话**：使用 `--resume` + `--session-id` 恢复历史会话
- **团队管理**：启动 leader 会话后，leader 通过 Claude Code 内置 TeamCreate/Task 工具创建 agent，Main 进程监听新进程同步 UI
- **进程监控**：监听 `exit`、`error` 事件，自动更新状态

### FileSystemService

- 使用 `chokidar` 监听工作目录变化，实时同步文件树
- 支持 CRUD 操作（新建/读取/重命名/删除文件和文件夹）
- 集成 `git` 命令获取文件变更状态（modified/untracked/staged）
- 提供 diff 数据（通过 `git diff` 解析）

## CLI 通信协议

### stream-json 事件类型

```typescript
type CLIEvent =
  | { type: 'system'; message: string; session_id: string }
  | { type: 'assistant'; message: { role: 'assistant'; content: ContentBlock[] } }
  | { type: 'tool_use'; name: string; input: Record<string, any> }
  | { type: 'tool_result'; content: string; is_error: boolean }
  | { type: 'result'; duration_ms: number; cost: { input_tokens: number; output_tokens: number } }
```

### 事件推送

```typescript
session.process.stdout.on('data', (chunk) => {
  for (const line of splitLines(chunk)) {
    const event = JSON.parse(line);
    mainWindow.webContents.send(`session:${session.id}:event`, event);
  }
});
```

## Renderer 状态管理

使用 Zustand：

```typescript
interface AppState {
  sessions: Map<string, SessionState>;
  activeSessionId: string | null;
  teams: Map<string, TeamState>;
  fileTree: FileNode;
  openFiles: string[];
  activePanelTab: string;
}
```

## UI 组件结构

```
App
├── SidebarLeft (文件树)
│   ├── FileTreeToolbar
│   ├── FileTree
│   │   └── FileTreeNode
│   └── OpenEditors
│
├── SidebarAgent (Agent DM 列表)
│   ├── NewSessionButton
│   ├── TeamGroup
│   │   ├── TeamHeader
│   │   └── AgentItem
│   └── StandaloneGroup
│       └── SessionItem
│
├── MainPanel (中间主区域)
│   ├── TabBar
│   ├── ConversationView
│   │   ├── MessageBubble
│   │   ├── ToolCallBlock
│   │   │   ├── ToolHeader
│   │   │   └── ToolDetail
│   │   └── ThinkingBlock
│   ├── CodeView (Monaco)
│   └── InputBar
│
└── StatusBar
```

## UI 布局

```
┌──────┬──────────┬────────────────────────┐
│ 文件  │ Agent列表 │                        │
│ 树    │ ┌──────┐ │     当前 Agent 对话     │
│      │ │🟢 Lead│ │                        │
│ src/ │ │🔵 Dev │ │  > 正在修改 App.tsx    │
│ pkg/ │ │💤 QA  │ │  > 运行测试中...       │
│      │ │       │ │                        │
│      │ └──────┘ │                        │
└──────┴──────────┴────────────────────────┘
```

## Agent 列表分组

```
── 团队 ──────────────
📂 重构项目 (3个agent运行中)
  🟢 team-lead
  🔵 frontend-dev
  💤 tester

── 独立会话 ─────────
💬 日常问答
💬 代码审查
```

## 用户流程

### 新建独立会话

1. 点击 "+ 新建会话"
2. 选择工作目录、输入会话名称（可选）
3. Main 进程 spawn `claude --output-format stream-json` 进程
4. Agent 列表出现新会话，自动切换到对话视图

### 新建团队

1. 点击 "+ 新建团队"
2. 向导：团队名称 + 工作目录 → 选择预设模板或自定义角色
3. 预设模板：全栈开发团队 / Bug 修复团队 / 自定义
4. Main 进程启动 leader 会话，发送包含团队配置的初始 prompt
5. Leader 自动创建 team 和成员 agent
6. Main 进程监测新 agent 进程，同步更新 Agent 列表

### 恢复历史会话

- 启动时读取本地存储的会话记录（session_id + 元信息）
- Agent 列表展示历史会话（灰色状态）
- 点击通过 `claude --resume --session-id xxx` 恢复

## 项目目录结构

```
claude-client/
├── electron.vite.config.ts
├── forge.config.ts
├── package.json
├── tsconfig.json
├── src/
│   ├── main/
│   │   ├── index.ts
│   │   ├── session/
│   │   │   ├── SessionManager.ts
│   │   │   ├── CLIParser.ts
│   │   │   └── TeamManager.ts
│   │   ├── filesystem/
│   │   │   ├── FileService.ts
│   │   │   └── FileWatcher.ts
│   │   └── ipc/
│   │       └── handlers.ts
│   ├── renderer/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── stores/
│   │   │   ├── sessionStore.ts
│   │   │   ├── fileStore.ts
│   │   │   └── uiStore.ts
│   │   ├── components/
│   │   │   ├── sidebar-file/
│   │   │   ├── sidebar-agent/
│   │   │   ├── conversation/
│   │   │   ├── editor/
│   │   │   ├── common/
│   │   │   └── dialogs/
│   │   ├── hooks/
│   │   │   ├── useSession.ts
│   │   │   └── useFileTree.ts
│   │   └── styles/
│   │       └── globals.css
│   └── shared/
│       ├── types.ts
│       └── constants.ts
└── resources/
    └── icon.icns
```

## 依赖选型

- **shadcn/ui** — 组件基础
- **Monaco Editor** — 文件查看和 diff
- **Tailwind CSS** — 样式
- **lucide-react** — 图标
- **chokidar** — 文件监听
- **zustand** — 状态管理
