import {
  File,
  FileCode,
  FileJson,
  FileText,
  FileType,
  Image,
  Package,
  Settings,
  type LucideIcon,
} from 'lucide-react';

const EXTENSION_ICON_MAP: Record<string, LucideIcon> = {
  ts: FileCode,
  tsx: FileCode,
  js: FileCode,
  jsx: FileCode,
  json: FileJson,
  md: FileText,
  txt: FileText,
  css: FileType,
  html: FileCode,
  png: Image,
  jpg: Image,
  svg: Image,
  toml: Settings,
  yaml: Settings,
  yml: Settings,
};

const FILENAME_ICON_MAP: Record<string, LucideIcon> = {
  'package.json': Package,
  'tsconfig.json': Settings,
  '.gitignore': Settings,
};

export function FileIcon({ name, size = 14 }: { name: string; size?: number }) {
  const iconStyle = { flexShrink: 0, color: 'var(--muted-foreground)' } as const;

  const ByName = FILENAME_ICON_MAP[name];
  if (ByName) return <ByName size={size} style={iconStyle} />;

  const ext = name.split('.').pop() ?? '';
  const ByExt = EXTENSION_ICON_MAP[ext];
  if (ByExt) return <ByExt size={size} style={iconStyle} />;

  return <File size={size} style={iconStyle} />;
}
