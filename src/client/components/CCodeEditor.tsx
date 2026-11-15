import { useEffect, useRef, useState } from 'react';
import Editor, { loader, type OnMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import { Maximize2, Minimize2, Moon, Sun, Wand2 } from 'lucide-react';
import type { CompileErrorDiagnostic, ExamMode } from '../../shared/types.js';

// Configure local Monaco bundle so editor works offline and without CDN latency
if (typeof self !== 'undefined') {
  (self as unknown as { MonacoEnvironment?: { getWorker: () => Worker } }).MonacoEnvironment = {
    getWorker() {
      return new editorWorker();
    },
  };
}
loader.config({ monaco });

interface CCodeEditorProps {
  value: string;
  onChange: (nextCode: string) => void;
  mode: ExamMode;
  diagnostics?: CompileErrorDiagnostic[];
  readOnly?: boolean;
  onResetStarter?: () => void;
}

export function CCodeEditor({
  value,
  onChange,
  mode,
  diagnostics = [],
  readOnly = false,
  onResetStarter,
}: CCodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [darkTheme, setDarkTheme] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const model = editor.getModel();
    if (!model) return;

    const markers: monaco.editor.IMarkerData[] = diagnostics
      .filter((d) => d.line !== null && d.line > 0)
      .map((d) => ({
        startLineNumber: d.line as number,
        startColumn: Math.max(1, d.column ?? 1),
        endLineNumber: d.line as number,
        endColumn: Math.max(2, (d.column ?? 1) + 12),
        message: `${d.turkishExplanation}\n(${d.rawMessage})`,
        severity:
          d.severity === 'error'
            ? monaco.MarkerSeverity.Error
            : monaco.MarkerSeverity.Warning,
      }));

    monaco.editor.setModelMarkers(model, 'gcc-diagnostics', markers);
  }, [diagnostics]);

  const formatIndentation = () => {
    const lines = value.replace(/\r\n/g, '\n').split('\n');
    let indent = 0;
    const formatted = lines.map((raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('}')) {
        indent = Math.max(0, indent - 1);
      }
      const lineOut = `${'    '.repeat(indent)}${trimmed}`;
      if (trimmed.endsWith('{')) {
        indent++;
      }
      return lineOut;
    });
    onChange(formatted.join('\n'));
  };

  const editorHeight = expanded ? '620px' : '400px';

  return (
    <div className="border border-[var(--border-strong)] rounded-md overflow-hidden bg-[#1A1D21]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F2EFE9] border-b border-[var(--border-hairline)] text-xs">
        <div className="flex items-center gap-2">
          <span className="font-code font-semibold text-[var(--ink-primary)]">solution.c</span>
          <span className="px-2 py-0.5 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)]">
            {mode === 'exam' ? 'Sınav Modu (Otomatik Tamamlama Kapalı)' : 'Çalışma Modu (C11)'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={formatIndentation}
            disabled={readOnly}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-50"
            title="Girintiyi düzenle"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Girintile</span>
          </button>
          {onResetStarter && !readOnly && (
            <button
              type="button"
              onClick={onResetStarter}
              className="px-2 py-1 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]"
            >
              Taslağa Sıfırla
            </button>
          )}
          <button
            type="button"
            onClick={() => setDarkTheme((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
            aria-label="Editör temasını değiştir"
          >
            {darkTheme ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkTheme ? 'Açık Tema' : 'Koyu Tema'}</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
            aria-label="Editör alanını büyüt veya küçült"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{expanded ? 'Küçült' : 'Genişlet'}</span>
          </button>
        </div>
      </div>

      <div style={{ height: editorHeight }} className="w-full min-h-[340px]">
        <Editor
          height="100%"
          language="c"
          theme={darkTheme ? 'vs-dark' : 'vs'}
          value={value}
          onChange={(val) => onChange(val ?? '')}
          onMount={handleMount}
          options={{
            readOnly,
            fontSize: 14,
            fontFamily: "'JetBrains Mono', Consolas, monospace",
            lineNumbers: 'on',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            autoIndent: 'full',
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
            quickSuggestions: mode === 'exam' ? false : true,
            suggestOnTriggerCharacters: mode === 'exam' ? false : true,
            parameterHints: { enabled: mode !== 'exam' },
            wordBasedSuggestions: mode === 'exam' ? 'off' : 'matchingDocuments',
            snippetSuggestions: mode === 'exam' ? 'none' : 'inline',
          }}
        />
      </div>
    </div>
  );
}
