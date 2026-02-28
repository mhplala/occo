import { useState, useEffect } from 'react';
import { FileCode, Loader2, Eye, Code } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useFileStore } from '../../stores/fileStore';

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico']);
const PDF_EXTENSIONS = new Set(['pdf']);
const MARKDOWN_EXTENSIONS = new Set(['md', 'mdx', 'markdown']);
const HTML_EXTENSIONS = new Set(['html', 'htm']);

function getExtension(filePath: string): string {
  return (filePath.split('.').pop() ?? '').toLowerCase();
}

function getMimeType(ext: string): string {
  const mimeMap: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    bmp: 'image/bmp',
    ico: 'image/x-icon',
    pdf: 'application/pdf',
  };
  return mimeMap[ext] ?? 'application/octet-stream';
}

export function CodeView() {
  const activeFilePath = useFileStore((s) => s.activeFilePath);
  const [content, setContent] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSource, setShowSource] = useState(false);

  const ext = activeFilePath ? getExtension(activeFilePath) : '';
  const isImage = IMAGE_EXTENSIONS.has(ext);
  const isPDF = PDF_EXTENSIONS.has(ext);
  const isMarkdown = MARKDOWN_EXTENSIONS.has(ext);
  const isHtml = HTML_EXTENSIONS.has(ext);
  const isBinary = isImage || isPDF;

  // Reset source view when switching files
  useEffect(() => {
    setShowSource(false);
  }, [activeFilePath]);

  useEffect(() => {
    if (!activeFilePath) {
      setContent(null);
      setBase64Data(null);
      return;
    }

    setLoading(true);
    setError(null);
    setContent(null);
    setBase64Data(null);

    if (isBinary) {
      window.api.fs
        .readFileBase64(activeFilePath)
        .then((data) => {
          setBase64Data(data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err?.message ?? 'Failed to read file');
          setLoading(false);
        });
    } else {
      window.api.fs
        .readFile(activeFilePath)
        .then((text) => {
          setContent(text);
          setLoading(false);
        })
        .catch((err) => {
          setError(err?.message ?? 'Failed to read file');
          setLoading(false);
        });
    }
  }, [activeFilePath, isBinary]);

  if (!activeFilePath) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '13px',
        color: 'var(--text-tertiary)',
      }}>
        Select a file to view
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      {/* Toolbar — shown for types with preview/source toggle */}
      {((isMarkdown || isHtml) && content !== null) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
          height: '30px',
          flexShrink: 0,
          borderBottom: '1px solid var(--border)',
          background: 'var(--card)',
        }}>
          <span style={{
            fontSize: '10px',
            color: 'var(--text-quaternary)',
            fontFamily: "'SF Mono', monospace",
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {activeFilePath}
          </span>
          <button
            onClick={() => setShowSource((s) => !s)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: '4px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: 'var(--text-tertiary)',
              fontSize: '10px',
              flexShrink: 0,
              transition: 'color 0.15s',
            }}
            className="hover:bg-[var(--muted)] hover:text-[var(--text-secondary)]"
            title={showSource ? 'Preview' : 'Source'}
          >
            {showSource ? <Eye size={11} /> : <Code size={11} />}
            <span>{showSource ? 'Preview' : 'Source'}</span>
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Loader2 size={20} style={{ color: 'var(--muted-foreground)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : error ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '32px' }}>
            <FileCode size={32} style={{ color: 'var(--destructive)', marginBottom: '12px' }} />
            <p style={{ fontSize: '13px', color: 'var(--destructive)' }}>{error}</p>
          </div>
        ) : isImage && base64Data ? (
          <ImageViewer base64={base64Data} ext={ext} filePath={activeFilePath} />
        ) : isPDF && base64Data ? (
          <PDFViewer base64={base64Data} />
        ) : isHtml && content !== null && !showSource ? (
          <HtmlViewer content={content} filePath={activeFilePath} />
        ) : isMarkdown && content !== null && !showSource ? (
          <MarkdownViewer content={content} />
        ) : content !== null ? (
          <SourceView content={content} />
        ) : null}
      </div>
    </div>
  );
}

/* ---- Markdown Renderer ---- */

function MarkdownViewer({ content }: { content: string }) {
  return (
    <div style={{ height: '100%', overflow: 'auto' }}>
      <div style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '32px 40px',
      }}>
        <div className="markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

/* ---- HTML Viewer ---- */

function HtmlViewer({ content, filePath }: { content: string; filePath: string }) {
  // Resolve the base URL from the file path so relative assets (css, images) load correctly
  const dirPath = filePath.substring(0, filePath.lastIndexOf('/'));
  const baseTag = `<base href="file://${dirPath}/">`;

  // Inject <base> into the HTML so relative paths resolve
  let html = content;
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${baseTag}`);
  } else if (/<html[^>]*>/i.test(html)) {
    html = html.replace(/<html[^>]*>/i, (match) => `${match}<head>${baseTag}</head>`);
  } else {
    html = `<head>${baseTag}</head>\n${html}`;
  }

  const blob = new Blob([html], { type: 'text/html' });
  const blobUrl = URL.createObjectURL(blob);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <iframe
        src={blobUrl}
        sandbox="allow-same-origin allow-scripts"
        style={{
          flex: 1,
          width: '100%',
          border: 'none',
          background: 'white',
        }}
        title="HTML Preview"
        onLoad={() => URL.revokeObjectURL(blobUrl)}
      />
    </div>
  );
}

/* ---- Source Code View ---- */

function SourceView({ content }: { content: string }) {
  return (
    <pre style={{
      padding: '16px',
      fontSize: '12px',
      lineHeight: '20px',
      fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace",
      color: 'var(--foreground)',
      whiteSpace: 'pre',
      overflowX: 'auto',
      margin: 0,
    }}>
      {content.split('\n').map((line, i) => (
        <div key={i} style={{
          display: 'flex',
          borderRadius: '3px',
          transition: 'background 0.1s',
        }} className="hover:bg-[var(--muted)]">
          <span style={{
            display: 'inline-block',
            width: '40px',
            paddingRight: '12px',
            textAlign: 'right',
            color: 'var(--text-quaternary)',
            userSelect: 'none',
            flexShrink: 0,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {i + 1}
          </span>
          <span style={{ flex: 1 }}>{line || '\n'}</span>
        </div>
      ))}
    </pre>
  );
}

/* ---- Image Viewer ---- */

function ImageViewer({ base64, ext, filePath }: { base64: string; ext: string; filePath: string }) {
  const [zoom, setZoom] = useState(1);
  const mime = getMimeType(ext);
  const src = `data:${mime};base64,${base64}`;
  const fileName = filePath.split('/').pop() ?? '';

  const sizeBytes = Math.round((base64.length * 3) / 4);
  const sizeLabel = sizeBytes > 1024 * 1024
    ? `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(sizeBytes / 1024)} KB`;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        height: '30px',
        flexShrink: 0,
        borderBottom: '1px solid var(--border)',
        background: 'var(--card)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{fileName}</span>
          <span style={{ fontSize: '10px', color: 'var(--text-quaternary)' }}>{sizeLabel}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <button
            onClick={() => setZoom((z) => Math.max(0.1, z - 0.25))}
            style={{
              padding: '2px 8px', fontSize: '11px', borderRadius: '4px', border: 'none',
              background: 'none', cursor: 'pointer', color: 'var(--text-secondary)',
            }}
            className="hover:bg-[var(--muted)]"
          >
            -
          </button>
          <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', width: '48px', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(5, z + 0.25))}
            style={{
              padding: '2px 8px', fontSize: '11px', borderRadius: '4px', border: 'none',
              background: 'none', cursor: 'pointer', color: 'var(--text-secondary)',
            }}
            className="hover:bg-[var(--muted)]"
          >
            +
          </button>
          <button
            onClick={() => setZoom(1)}
            style={{
              padding: '2px 8px', fontSize: '10px', borderRadius: '4px', border: 'none',
              background: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', marginLeft: '4px',
            }}
            className="hover:bg-[var(--muted)]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Image */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        background: 'repeating-conic-gradient(hsl(225, 10%, 14%) 0% 25%, hsl(225, 10%, 11%) 0% 50%) 0 0 / 16px 16px',
      }}>
        <img
          src={src}
          alt={fileName}
          draggable={false}
          style={{
            maxWidth: 'none',
            userSelect: 'none',
            transform: `scale(${zoom})`,
            transformOrigin: 'center',
            transition: 'transform 0.15s ease',
          }}
        />
      </div>
    </div>
  );
}

/* ---- PDF Viewer ---- */

function PDFViewer({ base64 }: { base64: string }) {
  const src = `data:application/pdf;base64,${base64}`;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <iframe
        src={src}
        style={{ flex: 1, width: '100%', border: 'none' }}
        title="PDF Viewer"
      />
    </div>
  );
}
