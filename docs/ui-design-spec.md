# Claude Client UI Design Spec

> Comprehensive redesign specification addressing padding inconsistencies, visual hierarchy, and overall polish.
> Reference apps: Cursor IDE, VS Code, Linear, Warp terminal, Claude.ai web.

---

## Current State Audit — Critical Issues

### 1. Off-Grid Spacing Values (Worst Offender)
- `AgentItem`: `py-[7px]` — 7px is not on any standard grid
- `gap-2.5` (10px), `px-2.5` (10px), `p-1.5` (6px) — used across 12+ components
- `px-3.5` (14px) in `MessageBubble`, `ToolCallBlock`, `ThinkingBlock` — 14px is not on 4px grid
- Sidebar content uses `px-1.5` (6px) — too tight, feels cramped

### 2. Inconsistent Border Radius
- `rounded-md` (6px): AgentItem, TeamGroup, FileTreeNode
- `rounded-lg` (8px): icon containers, close buttons, pre blocks
- `rounded-xl` (12px): inputs, buttons, ToolCallBlock, ThinkingBlock
- `rounded-2xl` (16px): InputBar container, DialogOverlay
- No clear system: same "category" of component uses different radii

### 3. Font Size Chaos (8 different sizes, no scale)
- 9px: kbd shortcuts, template descriptions
- 10px: status bar, section labels, hints, git badges, role tags
- 11px: title bar, tab labels, section headers, dialog labels, sidebar labels
- 12px: agent names, file names, buttons, tool names
- 13px: message text, input text, dialog inputs, welcome subtitle
- 14px: (gap — nothing uses it as font size)
- 20px/16px: welcome heading only
- No clear mapping of size → semantic role

### 4. Inconsistent Component Heights
- Title bar: 44px (h-11)
- Sidebar headers: 40px (h-10)
- Tab bar: 36px (h-9)
- Status bar: 24px (h-6)
- File tree items: 26px (h-[26px])
- Agent items: ~30px (7px + content + 7px)
- Heights don't form a coherent system

### 5. Cramped Spacing / No Breathing Room
- Sidebar content padding: only 6px (`px-1.5`) — items hug the edges
- Message gap: only 4px (`mt-1`) between consecutive messages — feels dense
- ThinkingBlock padding: 10px — should match message rhythm
- ToolCallBlock sections: 10px padding — tight for code blocks
- InputBar inner padding: 6px (`p-1.5`) — send button cramped against edge

---

## Design Tokens

### Spacing Scale (4px base grid)

All spacing must use these values. **No exceptions.**

| Token   | Value | Usage                                      |
|---------|-------|---------------------------------------------|
| `sp-0`  | 0px   | Reset                                       |
| `sp-1`  | 4px   | Tight inline gaps, icon-to-text minimum     |
| `sp-2`  | 8px   | Standard inline gap, compact padding        |
| `sp-3`  | 12px  | Standard component padding, item gaps       |
| `sp-4`  | 16px  | Section padding, generous component padding |
| `sp-5`  | 20px  | Content area horizontal padding             |
| `sp-6`  | 24px  | Large section gaps                          |
| `sp-8`  | 32px  | Section separators, major gaps              |
| `sp-10` | 40px  | Page-level padding                          |
| `sp-12` | 48px  | Large layout gaps                           |
| `sp-16` | 64px  | Hero/splash spacing                         |

**Banned values**: 6px, 7px, 10px, 14px — these are not on the 4px grid.

### Color Palette (keep current — it's well-designed)

```css
:root {
  /* Core palette — no changes needed, colors are solid */
  --background:           hsl(225, 15%, 8%);
  --background-secondary: hsl(225, 14%, 10%);
  --foreground:           hsl(220, 15%, 92%);

  /* Surface layers */
  --card:                 hsl(225, 14%, 11%);
  --card-hover:           hsl(225, 14%, 13%);
  --card-foreground:      hsl(220, 15%, 92%);

  /* Borders */
  --border:               hsl(225, 10%, 16%);
  --border-subtle:        hsl(225, 10%, 13%);
  --border-strong:        hsl(225, 10%, 22%);

  /* Primary */
  --primary:              hsl(24, 90%, 58%);
  --primary-hover:        hsl(24, 90%, 52%);
  --primary-foreground:   hsl(0, 0%, 100%);
  --primary-muted:        hsl(24, 80%, 58%, 0.12);

  /* Muted */
  --muted:                hsl(225, 12%, 14%);
  --muted-hover:          hsl(225, 12%, 17%);
  --muted-foreground:     hsl(220, 10%, 50%);

  /* Accent / Destructive — unchanged */
  --accent:               hsl(160, 60%, 45%);
  --destructive:          hsl(0, 72%, 55%);

  /* NEW: Text hierarchy colors */
  --text-primary:         hsl(220, 15%, 92%);   /* = foreground */
  --text-secondary:       hsl(220, 10%, 65%);   /* NEW: softer than primary, stronger than muted */
  --text-tertiary:        hsl(220, 10%, 50%);   /* = muted-foreground */
  --text-quaternary:      hsl(220, 10%, 35%);   /* NEW: very subtle, for hints/placeholders */
}
```

### Typography Scale

Use exactly these sizes. Map each to a semantic role.

| Token       | Size  | Weight | Line Height | Letter Spacing | Usage                                |
|-------------|-------|--------|-------------|----------------|--------------------------------------|
| `text-2xs`  | 10px  | 500    | 16px (1.6)  | normal         | Status bar, badges, timestamps       |
| `text-xs`   | 11px  | 500    | 16px (1.45) | normal         | Section labels, tab text, captions   |
| `text-sm`   | 12px  | 400    | 16px (1.33) | normal         | Sidebar items, compact UI text       |
| `text-base` | 13px  | 400    | 20px (1.54) | normal         | Body text, message content, inputs   |
| `text-lg`   | 15px  | 600    | 20px (1.33) | -0.01em        | Dialog titles, panel headers         |
| `text-xl`   | 18px  | 600    | 24px (1.33) | -0.02em        | Welcome heading                      |

**Section labels** (like "AGENTS", "TEAMS", "SESSIONS"):
- Size: 10px
- Weight: 600
- Transform: uppercase
- Letter spacing: 0.05em
- Color: `--text-tertiary`

**Removed sizes**: 9px (too small, unreadable). Anything that was 9px should become 10px.

### Border Radius Scale

| Token         | Value | Usage                                          |
|---------------|-------|-------------------------------------------------|
| `radius-sm`   | 4px   | Inline badges, small chips, code blocks         |
| `radius-md`   | 6px   | Buttons, inputs, sidebar items, tool blocks     |
| `radius-lg`   | 8px   | Cards, panels, containers                       |
| `radius-xl`   | 12px  | Dialogs, input bar container, large cards       |
| `radius-full` | 9999px| Pills, status dots                              |

**Rule**: Components within the same visual "layer" use the same radius.
- Interactive items in lists (agent item, file node, tab): `radius-md` (6px)
- Input fields and action buttons: `radius-md` (6px)
- Containers/cards wrapping content: `radius-lg` (8px)
- Top-level overlays (dialog, input bar): `radius-xl` (12px)

### Shadows (Elevation)

| Level | Value | Usage |
|-------|-------|-------|
| `shadow-sm`  | `0 1px 2px hsl(0 0% 0% / 0.15)` | Buttons, small elevations |
| `shadow-md`  | `0 2px 8px hsl(0 0% 0% / 0.2), 0 1px 2px hsl(0 0% 0% / 0.15)` | Dropdowns, popovers |
| `shadow-lg`  | `0 8px 24px hsl(0 0% 0% / 0.3), 0 2px 8px hsl(0 0% 0% / 0.2)` | Dialogs, modals |
| `shadow-glow`| `0 0 0 1px var(--border-strong)` | Focus rings (replaces current box-shadow hacks) |

### Transition Standards

| Property | Duration | Easing |
|----------|----------|--------|
| Color/bg | 150ms    | ease   |
| Transform| 200ms    | ease-out |
| Opacity  | 150ms    | ease   |
| Layout   | 200ms    | ease-out |

---

## Component Specifications

### AppLayout (`layout/AppLayout.tsx`)

#### Title Bar
- Height: **40px** (was 44px — tighter, matches Cursor/VS Code)
- Horizontal padding: **16px** (`px-4`)
- Background: keep current gradient
- Border bottom: `1px solid var(--border-subtle)` — keep
- Traffic light spacer: **72px** (keep `w-[70px]`, round to 72 for grid)
- Title text: **11px**, weight 500, color `--text-tertiary`, tracking `0.02em`

#### Main Content Row
- No changes to flex structure — it's correct
- Agent sidebar width: **240px** (keep)
- File sidebar width: **220px** (keep)
- Both sidebars: `border-r 1px solid var(--border)`, bg `--sidebar-bg`

### StatusBar (`layout/StatusBar.tsx`)

- Height: **28px** (was 24px — slightly more breathing room)
- Horizontal padding: **12px** (`px-3`) — keep
- Font size: **10px** weight 500 — keep
- Border top: `1px solid var(--border-subtle)` — keep
- Background: keep current gradient
- Icon sizes: **10px** for branch/folder, **6px** for status dot (was 5px — too small)
- Gap between left items: **12px** (`gap-3`) — keep
- Gap between right items: **12px** (`gap-3`) — keep

### SidebarAgent (`sidebar-agent/index.tsx`)

#### Header
- Height: **40px** (keep h-10)
- Horizontal padding: **12px** (`px-3`) — keep
- Title: 10px, weight 600, uppercase, tracking 0.05em, color `--text-tertiary`
- Action buttons: **28px** square (was 24px / `p-1.5`), `radius-md` (6px)
  - Before: `p-1.5` (6px on each side of 13px icon = 25px) — inconsistent
  - After: explicit `w-7 h-7` (28px), centered icon 14px

#### Section Labels ("Teams", "Sessions")
- Padding: **8px 8px 4px 8px** (`px-2 pt-2 pb-1`)
  - Was: `px-2 py-1` (8px, 4px) — close but adjust top for separation
- Font: 10px, weight 600, uppercase, tracking 0.05em
- Icon: 10px (was 9px — bump up), opacity 50%
- Gap icon-to-text: **4px** (`gap-1`)

#### Content Area
- Horizontal padding: **8px** (`px-2`) — was 6px (`px-1.5`), too tight
- Vertical padding between sections: **12px** (`space-y-3`) — keep
- Item list gap: **0px** (`space-y-0`) with divider-less tight list — keep `space-y-px`

#### Empty State
- Top padding: **48px** (`pt-12`) — was 64px (`pt-16`), too much
- Bottom padding: **32px** (`pb-8`) — keep
- Icon container: **48px** square, radius 12px
- Heading: 12px, weight 600
- Subtitle: 11px, weight 400, color `--text-tertiary`, line-height 1.5
- CTA button: height **32px**, padding **0 16px**, radius 6px, font 11px weight 600

### AgentItem (`sidebar-agent/AgentItem.tsx`)

- **Height**: min 32px, auto-expand for preview text
- **Padding**: **8px 8px** (`px-2 py-2`) — was `px-2.5 py-[7px]` (10px/7px, both off-grid!)
- **Gap** status-dot to content: **8px** (`gap-2`) — was 10px (`gap-2.5`)
- **Border-left active indicator**: 2px — keep, but change to 3px for more visibility
- **Active background**: keep `--sidebar-active`
- **Hover background**: keep `--sidebar-hover`
- **Radius**: `radius-md` (6px)
- **Name text**: 12px, weight 400 (normal), weight 500 when active
- **Preview text**: 10px, color `--text-quaternary`, margin-top 2px
  - Was `mt-0.5` (2px) — keep (this is the one valid 2px use for micro-spacing)

### AgentStatusDot (`sidebar-agent/AgentStatusDot.tsx`)

- **Default size**: 8px (was 7px — not on grid!)
- **Ring**: 2px, 30% opacity — keep
- **Ping animation**: keep, radius matches dot

### TeamGroup (`sidebar-agent/TeamGroup.tsx`)

- **Button padding**: **8px horizontal, 8px vertical** (`px-2 py-2`) — was `px-2.5 py-1.5` (10px/6px)
- **Chevron**: 10px — keep (micro-icon)
- **Team icon**: 12px (was 11px — round up)
- **Name text**: 12px, weight 500 — keep
- **Count badge**: 10px, font-mono, color `--text-tertiary`
- **Gap between items in row**: **4px** (`gap-1`) — was 6px (`gap-1.5`)
- **Children indent**: **16px** (`pl-4`) — was 12px (`pl-3`), more visible nesting
- **Radius**: `radius-md` (6px)

### SidebarFile (`sidebar-file/index.tsx`)

#### Header
- Same as SidebarAgent header — **40px** height, **12px** horizontal padding

#### Open Editors Section
- Section label: same spec as SidebarAgent section labels
- File items: height **28px** (was 26px — round to 4px grid)
- File item padding-left: **16px** (`pl-4`) — keep
- File name: 12px, weight 400, weight 500 when active
- Close button: **20px** square (was ~14px), centered X icon 10px
- Gap icon-to-name: **8px** (`gap-2`) — was 6px

#### File Tree Section
- Same section label spec
- Content padding: **8px** (`px-2`) — was 6px

#### Empty State
- Icon: 24px, opacity 20% — keep
- Text: 11px, color `--text-tertiary`
- Top padding: **40px** (`pt-10`) — keep
- Bottom padding: **32px** (`pb-8`) — keep

### FileTreeNode (`sidebar-file/FileTreeNode.tsx`)

- **Height**: **28px** (was 26px — bump to 4px grid: 28 = 4 * 7)
- **Indent formula**: `depth * 12 + 8` — was `depth * 12 + 6` (6 is off-grid)
  - Alternative: `depth * 16 + 8` for clearer nesting, but 12px increments work for deep trees
- **Chevron area**: width **16px** (`w-4`) — keep
- **Icon-to-name gap**: **8px** (`mr-2`) — was 6px (`mr-1.5`)
- **Chevron icon**: 10px — keep (was 11px, round down for crispness at this micro-size)
- **Folder icon**: 14px — keep
- **File icon**: 14px — keep
- **Name text**: 12px, truncated
- **Git status badge**: 10px, font-mono, **right margin 8px** (`mr-2`) — keep
- **Radius**: `radius-md` (6px) — was `rounded-md` which is 6px already, good
- **Directory node expanded**: no top-padding on children container — keep

### ConversationView (`conversation/ConversationView.tsx`)

- **Max content width**: **768px** (`max-w-3xl`) — keep, matches Claude.ai
- **Top/bottom padding**: **16px** (`py-4`) — keep
- **Message spacing**: **4px** (`mt-1`) between messages — **increase to 8px** (`mt-2`)
  - Currently messages feel squeezed together. 8px gives visual separation without wasting space.
- **Thinking block wrapper**: padding **20px horizontal, 12px vertical** (`px-5 py-3`) — keep px, change py to `py-3` (12px) — already correct
- **Empty state**: keep centered, text 13px (use `text-sm` = 13px? No, keep at 14px from tailwind `text-sm`)
  - Actually keep as `text-sm` which is 14px in tailwind — slight bump from 13px for readability

### MessageBubble (`conversation/MessageBubble.tsx`)

- **Layout**: flex row, gap between avatar and content
- **Horizontal padding**: **20px** (`px-5`) — keep
- **Vertical padding**: **16px** (`py-4`) — keep
- **Avatar-to-content gap**: **12px** (`gap-3`) — was 14px (`gap-3.5`), snap to grid!
- **Avatar**: **28px** square (`w-7 h-7`), radius **8px** (`radius-lg`) — keep
  - User avatar: bg `--muted`, ring `1px var(--border)`
  - Claude avatar: gradient (keep current)
  - Icon size: 14px (was 13px — round up)
  - Avatar `mt-0.5` (2px) — keep for optical alignment with first line of text
- **Role label**: 11px, weight 600
  - User: color `--text-tertiary`
  - Claude: color `--primary`
- **Text content**: 13px, weight 400, line-height **1.7** — keep (excellent for readability)
  - Color: `--text-primary`
  - `whitespace-pre-wrap break-words` — keep
- **Content block spacing**: **8px** (`space-y-2`) — keep

### InputBar (`conversation/InputBar.tsx`)

#### Outer Container
- Padding: **16px left/right, 16px bottom, 8px top** (`px-4 pb-4 pt-2`) — keep
- Max width: **768px** (`max-w-3xl`) — keep, matches messages

#### Input Box
- **Padding**: **8px** (`p-2`) — was 6px (`p-1.5`), too tight!
- **Border radius**: `radius-xl` (12px) — was 16px (`rounded-2xl`), slightly tighter feels more professional
- **Border**: `1px solid var(--border)` — keep
- **Focus state**: `border-color: var(--border-strong)`, `box-shadow: 0 0 0 1px var(--border-strong)` — keep

#### Textarea
- **Padding**: **12px horizontal, 8px vertical** (`px-3 py-2`) — keep
- **Font**: 13px, weight 400, line-height relaxed (1.625) — keep
- **Placeholder color**: `--text-quaternary` (lighter than current `--muted-foreground`)

#### Send Button
- **Size**: **32px** square (`w-8 h-8`) — keep
- **Radius**: **8px** (`radius-lg`) — was 12px (`rounded-xl`), too round for a 32px element
- **Icon**: 14px, strokeWidth 2.5 — keep
- **Active state**: bg `--primary`, shadow-sm
- **Disabled state**: bg `--muted`, color `--text-quaternary`

#### Stop Button
- Same dimensions as send button
- **Radius**: **8px** — match send button
- **Icon**: 12px square, filled — keep

#### Hint Text
- **Font**: 10px, color `--text-quaternary` (not muted-foreground with opacity hack)
- **Margin top**: **8px** (`mt-2`) — keep
- Remove `opacity-40` — use `--text-quaternary` color instead for consistent rendering

### ThinkingBlock (`conversation/ThinkingBlock.tsx`)

- **Padding**: **12px 16px** (`px-4 py-3`) — was `px-3.5 py-2.5` (14px/10px, both off-grid!)
- **Radius**: `radius-lg` (8px) — was 12px, should match ToolCallBlock
- **Icon**: 14px (was 13px)
- **Text**: 12px, weight 500, color `--primary`, opacity 80% — keep
- **Dot animation**: keep bouncing dots, but size **4px** (was `w-1 h-1` = 4px) — keep
- **Gap icon-to-text**: **8px** (`gap-2`) — was 10px (`gap-2.5`)
- **Border**: `1px solid hsl(24, 80%, 58%, 0.1)` — keep

### ToolCallBlock (`conversation/ToolCallBlock.tsx`)

#### Container
- **Radius**: `radius-lg` (8px) — was 12px (`rounded-xl`), too round for a content block
- **Border**: `1px solid var(--border)` — keep
- **Background**: `--card` — keep

#### Header (clickable)
- **Padding**: **12px 16px** (`px-4 py-3`) — was `px-3.5 py-2.5` (14px/10px)
- **Chevron**: 10px (was 11px) — standardize to 10px for all chevrons
- **Tool icon container**: **20px** square, radius 4px (`radius-sm`) — keep
  - Icon: 12px (was 11px)
- **Tool name**: 12px, weight 500
- **Status icon**: 14px (was 12-13px) — standardize
- **Gap**: **8px** (`gap-2`) — was 10px (`gap-2.5`)
- **Hover**: bg `--card-hover` — keep

#### Expanded Detail Sections
- **Section padding**: **16px horizontal, 12px vertical** (`px-4 py-3`) — was `px-3.5 py-2.5`
- **Label**: 10px, weight 600, uppercase, tracking 0.05em, color `--text-tertiary`
- **Label margin-bottom**: **8px** (`mb-2`) — was 6px (`mb-1.5`)
- **Pre blocks**:
  - Padding: **12px** (`p-3`) — was 10px (`p-2.5`)
  - Font: 11px, font-mono, line-height 1.5
  - Radius: `radius-md` (6px) — was 8px
  - Max height: 160px, overflow-y auto — keep
  - Border: `1px solid var(--border-subtle)` — keep
  - Background: `--background` — keep

### TabBar (`editor/TabBar.tsx`)

- **Height**: **36px** (`h-9`) — keep
- **Background**: `--card` — keep
- **Border bottom**: `1px solid var(--border)` — keep

#### Tab Items
- **Horizontal padding**: **12px** (`px-3`) — standardize (was mix of `px-3` and `px-3.5`)
- **Font**: 11px, weight 400, weight 500 when active
- **Icon-to-text gap**: **4px** (`gap-1`) — was 6px (`gap-1.5`), tighter for tab context
- **Active indicator**: `border-bottom 2px solid var(--primary)`, bg `--background` — keep
- **Close button**: **16px** square (`w-4 h-4`), centered X 10px, radius 4px
  - Opacity: 0 → 1 on group hover — keep
- **Tab separator**: `border-right 1px solid var(--border)` — keep

### CodeView (`editor/CodeView.tsx`)

#### Breadcrumb Bar
- **Padding**: **16px horizontal, 8px vertical** (`px-4 py-2`) — was `px-4 py-1.5` (6px vertical, off-grid)
- **Font**: 11px, font-mono, color `--text-tertiary`, opacity 70% — remove opacity, use `--text-quaternary` instead
- **Background**: `--card` — keep
- **Border bottom**: `1px solid var(--border)` — keep

#### Code Content
- **Padding**: **16px** (`p-4`) — keep
- **Line height**: **20px** (`leading-5`) — keep
- **Font size**: 12px, font-mono — keep
- **Line number width**: **40px** (`w-10`), right padding **12px** (`pr-3`) — keep
- **Line number color**: `--text-quaternary` (replace `--muted-foreground` + `opacity-30` hack)
- **Hover line**: bg `--muted`, radius `radius-sm` (4px) — was `rounded-sm` (2px), bump up

### DialogOverlay (`dialogs/DialogOverlay.tsx`)

#### Backdrop
- `bg-black/60 backdrop-blur-sm` — keep (industry standard)

#### Dialog Container
- **Max width**: **448px** (`max-w-md`) — keep
- **Outer margin**: **16px** (`mx-4`) — keep
- **Radius**: `radius-xl` (12px) — was 16px (`rounded-2xl`), slightly tighter
- **Border**: `1px solid var(--border)` — keep
- **Shadow**: `shadow-lg` — keep
- **Background**: `--card` — keep

#### Dialog Header
- **Padding**: **20px horizontal, 16px vertical** (`px-5 py-4`) — keep
- **Title**: 15px (`text-lg`), weight 600 — was 13px, **increase for clearer hierarchy**
- **Close button**: **28px** square (`w-7 h-7`), radius 6px, icon 14px — keep

#### Dialog Content
- **Padding**: **20px horizontal, 16px vertical** (`px-5 py-4`) — keep

### NewSessionDialog (`dialogs/NewSessionDialog.tsx`)

#### Form Fields
- **Spacing between fields**: **16px** (`space-y-4`) — keep
- **Label**: 10px, weight 600, uppercase, tracking 0.05em, color `--text-tertiary`
  - Was 11px — change to 10px to match section labels globally
- **Label-to-input gap**: **8px** (`space-y-2`) — was 6px (`space-y-1.5`)

#### Input Fields
- **Padding**: **12px horizontal, 8px vertical** (`px-3 py-2`) — was `px-3 py-2.5` (10px vertical, off-grid!)
- **Height**: resulting ~36px (8 + 16 content + 8 + 2 border = 34, round to 36 with line-height)
  - Alternative: explicit `h-9` (36px) for consistency
- **Font**: 13px — keep
- **Radius**: `radius-md` (6px) — was 12px, too round for an input field
- **Border**: `1px solid var(--border)` — keep
- **Focus**: `border-color: var(--border-strong)`, `shadow-glow` — keep behavior

#### Browse Button
- Match input height (36px)
- Padding: **12px horizontal** (`px-3`) — keep
- Radius: `radius-md` (6px)

#### Action Buttons
- **Height**: **32px** (explicit `h-8`)
- **Horizontal padding**: **16px** (`px-4`) — keep
- **Font**: 12px, weight 500
- **Radius**: `radius-md` (6px) — was 12px
- **Primary button**: bg `--primary`, shadow-sm
- **Secondary button**: border `1px solid var(--border)`, transparent bg
- **Gap between buttons**: **8px** (`gap-2`) — keep
- **Top spacing**: **8px** (`pt-2`) — keep

### NewTeamDialog (`dialogs/NewTeamDialog.tsx`)

Same as NewSessionDialog for shared elements, plus:

#### Template Cards
- **Grid**: 3 columns, gap **8px** (`gap-2`) — keep
- **Card padding**: **12px** (`p-3`) — keep
- **Radius**: `radius-lg` (8px) — was 12px
- **Border**: `1px solid var(--border)`, active: `1px solid var(--primary)`
- **Icon container**: **32px** square, radius 8px — keep
  - Icon: 16px — keep
- **Template name**: 11px, weight 500
- **Template desc**: 10px, color `--text-tertiary`, line-height 1.4
  - Was 9px — **increase to 10px** (9px is unreadable)

#### Role Tags
- **Padding**: **8px horizontal, 4px vertical** (`px-2 py-1`) — was `px-2 py-0.5` (2px vertical, too tight)
- **Font**: 10px, weight 500
- **Radius**: `radius-sm` (4px) — was 6px
- **Background**: `--muted`
- **Gap between tags**: **4px** (`gap-1`) — was 6px

### WelcomePanel (`layout/MainPanel.tsx`)

#### Tab Placeholder
- Same height as TabBar: **36px**
- "Welcome" tab: same styling as active tab in TabBar

#### Hero Section
- **Logo container**: **64px** square, radius 16px — keep
- **Logo icon**: 28px — keep
- **Logo shadow**: keep current glow effect
- **Logo to title gap**: **24px** (`mb-6`) — keep
- **Title**: 18px (`text-xl`), weight 600, tracking -0.02em
- **Subtitle**: 13px, color `--text-tertiary`, line-height 1.6, max-width 320px
- **Subtitle to cards gap**: **32px** (`mb-8`) — keep

#### Action Cards
- **Grid**: 2 columns, gap **12px** (`gap-3`) — keep
- **Max width**: 448px (`max-w-md`) — keep
- **Card padding**: **12px** (`p-3`) — keep
- **Card radius**: `radius-lg` (8px) — was 12px
- **Card border**: `1px solid var(--border)`
- **Icon container**: **32px** square, radius 8px — keep
- **Icon**: 14px — keep
- **Title**: 12px, weight 500
- **Description**: 10px, color `--text-tertiary`
  - Was: some at 10px, some at 9px — standardize to 10px
- **Keyboard shortcut badge**: 10px (was 9px!), font-mono, bg `--muted`, radius 4px, padding `4px 4px` (`px-1 py-0.5` round to `px-1 py-px`)

#### Footer Hint
- **Font**: 10px, color `--text-quaternary`
- **Top margin**: **32px** (`mt-8`) — keep
- Remove `opacity-50` hack — use `--text-quaternary` color directly

---

## Global Rules

### Opacity Hacks — Eliminate

Current code uses `opacity-XX` as a color-darkening hack in many places:
- `opacity-30` on line numbers
- `opacity-40` on hint text
- `opacity-50` on empty states and status bar items
- `opacity-60` on various secondary elements
- `opacity-70` on breadcrumb paths
- `opacity-80` on status bar items

**Replace all with semantic colors** (`--text-secondary`, `--text-tertiary`, `--text-quaternary`). Opacity hacking makes hover states and transitions inconsistent and breaks when layered on colored backgrounds.

### Chevron Icon Size — Standardize

All tree/accordion chevrons: **10px**. Currently some are 10px, some 11px, some 9px.

### Interactive Item Hit Targets

Minimum clickable area: **28px** height. Currently FileTreeNode and tab close buttons are smaller.

### Border Consistency

- Content area separators: `var(--border)`
- Subtle/nested separators: `var(--border-subtle)`
- Active/focused borders: `var(--border-strong)`
- Never mix within same visual context

---

## Implementation Priority

### Phase 1: Grid Alignment (Highest Impact)
Fix all off-grid values. Key changes:
1. `AgentItem` py: 7px → 8px
2. All `gap-2.5` (10px) → `gap-2` (8px) or `gap-3` (12px)
3. All `px-2.5` (10px) → `px-2` (8px) or `px-3` (12px)
4. All `px-3.5` (14px) → `px-4` (16px)
5. All `p-1.5` (6px) → `p-2` (8px)
6. All `py-2.5` (10px) → `py-2` (8px) or `py-3` (12px)
7. All `py-1.5` (6px) → `py-2` (8px)
8. All `space-y-1.5` → `space-y-2`

### Phase 2: Border Radius Normalization
Reduce `rounded-xl` (12px) and `rounded-2xl` (16px) overuse:
1. ToolCallBlock, ThinkingBlock: xl → lg (8px)
2. Inputs: xl → md (6px)
3. Action buttons: xl → md (6px)
4. InputBar container: 2xl → xl (12px)
5. Dialog: 2xl → xl (12px)
6. Action cards: xl → lg (8px)

### Phase 3: Typography + Opacity Cleanup
1. Eliminate all 9px fonts → 10px
2. Increase dialog title from 13px → 15px
3. Replace all opacity hacks with `--text-secondary/tertiary/quaternary`
4. Standardize section label styles globally

### Phase 4: Breathing Room
1. Sidebar content px: 6px → 8px
2. Message spacing mt: 4px → 8px
3. Label-to-input gap: 6px → 8px
4. File tree item height: 26px → 28px
5. Status bar height: 24px → 28px
6. ToolCallBlock section padding: 10px → 12px/16px

---

## Quick Reference — Before → After

| Component.Property | Before | After | Why |
|---|---|---|---|
| AgentItem.paddingY | 7px | 8px | Grid alignment |
| AgentItem.paddingX | 10px | 8px | Grid alignment |
| AgentItem.gap | 10px | 8px | Grid alignment |
| AgentStatusDot.size | 7px | 8px | Grid alignment |
| MessageBubble.gap | 14px | 12px | Grid alignment |
| ThinkingBlock.px | 14px | 16px | Grid alignment |
| ThinkingBlock.py | 10px | 12px | Grid alignment |
| ToolCallBlock.px | 14px | 16px | Grid alignment |
| ToolCallBlock.py | 10px | 12px | Grid alignment |
| InputBar.innerP | 6px | 8px | Breathing room |
| SidebarContent.px | 6px | 8px | Breathing room |
| FileTreeNode.height | 26px | 28px | Grid alignment |
| StatusBar.height | 24px | 28px | Breathing room |
| ConversationView.msgGap | 4px | 8px | Breathing room |
| Dialog.radius | 16px | 12px | Professional feel |
| Inputs.radius | 12px | 6px | Match buttons |
| ToolCallBlock.radius | 12px | 8px | Content block style |
| DialogTitle.fontSize | 13px | 15px | Hierarchy |
| TemplateDesc.fontSize | 9px | 10px | Readability |
| KbdShortcut.fontSize | 9px | 10px | Readability |
| TitleBar.height | 44px | 40px | Tighter, pro look |
| CodeBreadcrumb.py | 6px | 8px | Grid alignment |
| TeamGroup.childIndent | 12px | 16px | Clearer nesting |
| Label-input.gap | 6px | 8px | Breathing room |
| Input.py | 10px | 8px | Grid alignment |
