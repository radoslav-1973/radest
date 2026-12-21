import { useEffect, useRef, useState } from 'react';
import { EXAMPLES, GROUPS } from '../data/n3-examples';
import 'codemirror/lib/codemirror.css';
import 'codemirror/theme/material-darker.css';
import 'codemirror/theme/eclipse.css';
import 'codemirror/mode/turtle/turtle';
import 'codemirror/addon/selection/active-line';

import { CustomExampleSelect } from './CustomSelect';

function findMatchingBrace(input: string, start: number, startLine: number): { end: number; endLine: number } {
  let depth = 0;
  let line = startLine;
  let i = start;
  let inString = false;
  let stringQuote = '';
  let escaped = false;

  while (i < input.length) {
    const c = input[i];

    // # comment — skip to end of line (only when not in string)
    if (!inString && c === '#') {
      while (i < input.length && input[i] !== '\n') i++;
      continue;
    }

    // String start / end: " ... " or ' ... '
    if (!inString && (c === '"' || c === "'")) {
      // """ long string? treat as " for simplicity, the \" escape logic still works
      inString = true;
      stringQuote = c;
      i++;
      continue;
    }
    if (inString) {
      if (escaped) { escaped = false; i++; continue; }
      if (c === '\\') { escaped = true; i++; continue; }
      if (c === '\n') line++;
      if (c === stringQuote) { inString = false; }
      i++;
      continue;
    }

    if (c === '\n') line++;
    if (c === '{') depth++;
    if (c === '}') {
      depth--;
      if (depth === 0) return { end: i, endLine: line };
    }
    i++;
  }
  return { end: -1, endLine: line };
}

function parseRules(input: string): { text: string; arrowLine: number; op: string }[] {
  const rules: { text: string; arrowLine: number; op: string }[] = [];
  let i = 0, line = 0;
  const n = input.length;

  while (i < n) {
    // Skip whitespace / newlines / comments at top level too
    if (input[i] === '#') {
      while (i < n && input[i] !== '\n') i++;
      continue;
    }
    if (input[i] === '\n') { line++; i++; continue; }
    if (input[i] !== '{') { i++; continue; }

    const first = findMatchingBrace(input, i, line);
    if (first.end === -1) break;
    let p = first.end + 1, pLine = first.endLine;
    while (p < n && /\s/.test(input[p])) { if (input[p] === '\n') pLine++; p++; }
    const op = input.slice(p, p + 2);
    if (op !== '=>' && op !== '<=') { i = first.end + 1; line = first.endLine; continue; }
    const arrowLine = pLine;
    p += 2;
    while (p < n && /\s/.test(input[p])) { if (input[p] === '\n') pLine++; p++; }
    if (input[p] !== '{') { i = first.end + 1; line = first.endLine; continue; }

    const second = findMatchingBrace(input, p, pLine);
    if (second.end === -1) break;
    let r = second.end + 1;
    let rLine = second.endLine;
    while (r < n && /\s/.test(input[r])) { if (input[r] === '\n') rLine++; r++; }
    if (input[r] !== '.') { i = second.end + 1; line = second.endLine; continue; }

    rules.push({ text: input.slice(i, r + 1), arrowLine, op });
    i = r + 1; line = rLine;
  }
  return rules;
}

// Count how many times each rule fired: pe:rule N -> idx N-1
function countRuleUses(closure: string, rulesCount: number): Map<number, number> {
  const counts = new Map<number, number>();
  for (const m of closure.matchAll(/pe:rule\s+(\d+)/g)) {
    const n = parseInt(m[1], 10);
    if (n >= 1 && n <= rulesCount) {
      const idx = n - 1;
      counts.set(idx, (counts.get(idx) || 0) + 1);
    }
  }
  return counts;
}

const CUSTOM_ID = '__custom__';
const CUSTOM_EXAMPLE = {
  id: CUSTOM_ID,
  group: '',
  title: 'Paste custom data...',
  description: 'Write or paste your own formula',
  n3: '',
  sparqlQuery: '',
};

export default function N3EyelingCMD() {
  const defaultEx = EXAMPLES.find(e => e.id === 'Notation3') || EXAMPLES[0];
  const [activeId, setActiveId] = useState(defaultEx.id);
  const [input, setInput] = useState(defaultEx.n3);
  const [output, setOutput] = useState('');
  const [timeMs, setTimeMs] = useState<number | null>(null);
  const [status, setStatus] = useState('Ready. Click Apply rules.');
  const [error, setError] = useState('');
  const [firedCounts, setFiredCounts] = useState<Map<number, number>>(new Map());

  const active = activeId === CUSTOM_ID
    ? CUSTOM_EXAMPLE
    : EXAMPLES.find(e => e.id === activeId) || EXAMPLES[0];

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cmRef = useRef<any>(null);
  const isProgrammatic = useRef(false);
  const [showFullProof, setShowFullProof] = useState(false);

  // 1. Init CodeMirror once
  useEffect(() => {
    let cancelled = false;
    let cm: any = null;
    let cleanupTheme: (() => void) | null = null;
    async function init() {
      if (!textareaRef.current || cmRef.current) return;
      const mod: any = await import('codemirror');
      if (cancelled || !textareaRef.current) return;
      const CodeMirror = mod.default || mod;
      cm = CodeMirror.fromTextArea(textareaRef.current, {
        mode: 'turtle',
        theme: 'eclipse',
        lineNumbers: true,
        lineWrapping: true,
        tabSize: 2,
        indentUnit: 2,
        styleActiveLine: true,
        gutters: ['CodeMirror-linenumbers', 'my-gutter'],
      });
      cmRef.current = cm;
      cm.on('change', () => {
        if (isProgrammatic.current) return;
        setInput(cm.getValue());
      });
      function isDark() {
  	const el = document.documentElement;
  	// Explicit site theme must wins
  	if (el.classList.contains('dark')) return true;
  	if (el.classList.contains('light')) return false;

  	const attr = el.getAttribute('data-theme');
  	if (attr === 'dark') return true;
  	if (attr === 'light') return false;

  	// Only if site has no explicit theme, fall back to OS mode
  	return window.matchMedia('(prefers-color-scheme: dark)').matches;
	}

      function applyCmTheme() {
        if (cm) cm.setOption('theme', isDark() ? 'material-darker' : 'eclipse');
      }
      applyCmTheme();
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyCmTheme);
      const obs = new MutationObserver(applyCmTheme);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
      cleanupTheme = () => {
        mq.removeEventListener('change', applyCmTheme);
        obs.disconnect();
      };
    }
    init();
    return () => {
      cancelled = true;
      if (cleanupTheme) cleanupTheme();
      if (cm) cm.toTextArea();
      cmRef.current = null;
    };
  }, []);

  // 2. Push state -> CodeMirror + re-mark dots
  useEffect(() => {
    const cm = cmRef.current;
    if (!cm) return;
    if (cm.getValue() !== input) {
      isProgrammatic.current = true;
      cm.setValue(input);
      isProgrammatic.current = false;
    }
    renderDots(cm, parseRules(input), firedCounts);
    }, [input, firedCounts]);

    // 3. Close mobile dot tooltips when tapping outside (runs once on mount)
useEffect(() => {
  const closeDotTooltips = () => {
    document
      .querySelectorAll('.tooltip-open')
      .forEach((el) => el.classList.remove('tooltip-open'));
  };
  document.addEventListener('touchstart', closeDotTooltips);
  document.addEventListener('click', closeDotTooltips);
  return () => {
    document.removeEventListener('touchstart', closeDotTooltips);
    document.removeEventListener('click', closeDotTooltips);
  };
}, []);



  function pick(id: string) {
    if (id === CUSTOM_ID) {
      setActiveId(CUSTOM_ID);
      setInput('');
      setOutput('');
      setError('');
      setStatus('Ready - paste your data');
      setTimeMs(null);
      setFiredCounts(new Map());
      return;
    }
    const ex = EXAMPLES.find(e => e.id === id);
    if (!ex) return;
    setActiveId(id);
    setInput(ex.n3);
    setOutput('');
    setError('');
    setStatus('Ready. Click Apply rules.');
    setTimeMs(null);
    setFiredCounts(new Map());
  }

  async function run() {
    setError(''); setStatus('Reasoning...');
    const start = performance.now();
    try {
      const rules = parseRules(input);
      const mod: any = await import('eyeling/browser');
      const fn = mod.reasonStream || mod.reason || mod.default?.reasonStream;
      if (!fn) throw new Error('eyeling/browser has no reasonStream');

      const result: any = fn(input, { proof: true });
      const resolved = result && typeof result.then === 'function' ? await result : result;
      const text = resolved?.closureN3 || resolved?.output || resolved?.n3 || '';
      setOutput(text || '# Eyeling returned empty output.');

      // Dots — one call, does everything
      const counts = hintDots(resolved?.closureN3 || '', rules);

      setTimeMs(performance.now() - start);
      setStatus(`Done. ${counts.size} / ${rules.length} rules used in proof.`);
    } catch (e: any) {
      setError(e.message || String(e));
      setStatus('Failed.');
    }
  }

  async function inspectProof() {
    setError(''); setStatus('Inspecting proof format...');
    try {
      const mod: any = await import('eyeling/browser');
      const fn = mod.reasonStream || mod.reason || mod.default?.reasonStream;
      const result: any = fn(input, { proof: true });
      const resolved = result && typeof result.then === 'function' ? await result : result;

      const closure: string = resolved?.closureN3 || '';
      const rules = parseRules(input);
      const counts = countRuleUses(closure, rules.length);

      // This triggers useEffect [input, firedCounts] -> renderDots()
      setFiredCounts(counts);

      // All pe:rule lines in closure
      const peLines = closure.match(/pe:rule.*$/gm) || [];

      // Derived triples (non-proof lines) — first 20 as sample
      const derivedLines = closure
        .split('\n')
        .filter(l => l.trim() && !l.includes('pe:') && !l.trim().startsWith('#'))
        .slice(0, 20);

      // Per-rule report
      const perRule = rules.map((r, idx) => {
        const c = counts.get(idx) || 0;
        const status = c > 0 ? `✅ FIRED ${c}x` : `⚪ NOT FIRED`;
        return `Rule ${idx + 1} | op=${r.op} | line ${r.arrowLine + 1} | ${status}\n` +
               `  ${r.text.slice(0, 120).replace(/\n/g, ' ')}`;
      }).join('\n');

      // Which pe:rule values exist in closure at all
      const peValues = [...new Set(peLines.map(l => l.match(/pe:rule\s+(\d+)/)?.[1]).filter(Boolean))];

      setOutput(
        `=== PROOF SUMMARY ===\n` +
        `Closure length: ${closure.length} chars | ${closure.split('\n').length} lines\n` +
        `RULES IN FILE: ${rules.length}\n` +
        `RULES FIRED: ${counts.size} / ${rules.length}\n` +
        `TOTAL pe:rule HITS: ${peLines.length}\n` +
        `DERIVED: ${resolved?.derived?.length ?? 'n/a'}\n` +
        `pe:rule VALUES IN CLOSURE: ${peValues.join(', ') || '(none)'}\n` +
        `\n=== PER-RULE ===\n${perRule}\n` +
        `\n=== PE:RULE LINES (first 30) ===\n${peLines.slice(0, 30).join('\n')}` +
        (peLines.length > 30 ? `\n... +${peLines.length - 30} more` : '') +
        `\n\n=== SAMPLE DERIVED (first 20, no pe:) ===\n${derivedLines.join('\n') || '(none)'}` +
        `\n\n=== FULL CLOSURE ===\n${closure}`
      );
      setShowFullProof(true);
      setStatus('Check console + output panel');
    } catch (e: any) {
      setError(e.message || String(e));
      setStatus('Failed.');
      setFiredCounts(new Map());
    }
  }

  function hintDots(closure: string, rules: { text: string; arrowLine: number; op: string }[]) {
    const counts = countRuleUses(closure, rules.length);
    setFiredCounts(counts);
    return counts;
  }

  function renderDots(
  cm: any,
  rules: { text: string; arrowLine: number; op: string }[],
  counts: Map<number, number>
) {
  cm.clearGutter('my-gutter');
  rules.forEach((rule, idx) => {
    const count = counts.get(idx) || 0;
    const el = document.createElement('div');
    el.className = count > 0 ? 'my-dot my-dot-fired' : 'my-dot';
    el.textContent = '●';
    el.setAttribute('tabindex', '0');
    el.setAttribute(
      'data-tooltip',
      count > 0
        ? `Rule ${idx + 1} (${rule.op}) — used ${count}x in proof`
        : `Rule ${idx + 1} (${rule.op}) — not used in proof`
    );

    // Prevent CodeMirror from stealing focus & toggle tooltip on mobile tap
    const handleTap = (e: Event) => {
      e.stopPropagation(); // Stops CodeMirror from focusing the editor
      const wasOpen = el.classList.contains('tooltip-open');
      // Close any other open dot tooltips first
      document
        .querySelectorAll('.tooltip-open')
        .forEach((openEl) => openEl.classList.remove('tooltip-open'));
      if (!wasOpen) {
        el.classList.add('tooltip-open');
      }
    };

    el.addEventListener('touchstart', handleTap, { passive: true });
    el.addEventListener('click', handleTap);

    cm.setGutterMarker(rule.arrowLine, 'my-gutter', el);
  });
}
  return (
    <div className="n3-card">
          <div className="n3-group">
  <label className="n3-group-title" htmlFor="n3-example-select">
    Choose an example
  </label>
  <CustomExampleSelect
    id="n3-example-select"
    activeId={activeId}
    customId={CUSTOM_ID}
    groups={GROUPS}
    examples={EXAMPLES}
    onPick={pick}
  />
</div>
      <label className="n3-example-label" htmlFor="code-mirror">{active.description}</label>
      <textarea
          id="code-mirror"
          ref={textareaRef}
          defaultValue={input}
          rows={14}
          className="n3-main-textarea"
          onChange={(e) => {
            setInput(e.target.value);
            setFiredCounts(new Map());
            setOutput('');
            setStatus('Ready - paste your data');
          }}
        />
      <div className="n3-row">
        <button type="button" onClick={run} className="n3-btn-primary n3-btn-small">Apply rules</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
            <input
              type="checkbox"
              checked={showFullProof}
              onChange={(e) => setShowFullProof(e.target.checked)}
            />
            Proof
        </label>
        {showFullProof && (
            <button type="button" onClick={inspectProof} className="n3-btn-primary n3-btn-small"> Summary</button>
          )}
      </div>
        <span>{status} {timeMs !== null && <>- <strong>{timeMs.toFixed(1)} ms</strong></>}</span>
      {error && <pre className="n3-error">{error}</pre>}
      <pre className="n3-output-pre">
        {output ? (
          showFullProof
            ? output
            : output.split('\n').slice(0, 6).join('\n')
        ) : 'Click Apply rules.'}
        {output.split('\n').length > 6 && !showFullProof &&
          '\n... (truncated, proof continues — tick "Proof")'}
      </pre>
    </div>
  );
}
