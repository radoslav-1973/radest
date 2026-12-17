import { useEffect, useRef, useState } from 'react';
import { EXAMPLES, GROUPS } from '../data/n3-examples';
import 'codemirror/lib/codemirror.css';
import 'codemirror/theme/material-darker.css';
import 'codemirror/theme/eclipse.css';
import 'codemirror/mode/turtle/turtle';
import 'codemirror/addon/selection/active-line';

const CUSTOM_ID = '__custom__';
const CUSTOM_EXAMPLE = {
  id: CUSTOM_ID,
  group: '',
  title: 'Paste custom data...',
  description: 'Write or paste your own formula',
  n3: '',
  sparqlQuery: '',
};

export default function N3EyelingCM() {
  const defaultEx = EXAMPLES.find(e => e.id === 'socrates-hello') || EXAMPLES[0];
  const [activeId, setActiveId] = useState(defaultEx.id);
  const [input, setInput] = useState(defaultEx.n3);
  const [output, setOutput] = useState('');
  const [timeMs, setTimeMs] = useState<number | null>(null);
  const [status, setStatus] = useState('Ready. Click Apply rules.');
  const [error, setError] = useState('');
  const [firedRules, setFiredRules] = useState<Set<number>>(new Set());

  const active = activeId === CUSTOM_ID
    ? CUSTOM_EXAMPLE
    : EXAMPLES.find(e => e.id === activeId) || EXAMPLES[0];

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cmRef = useRef<any>(null);
  const isProgrammatic = useRef(false);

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
    cm.clearGutter('my-gutter');
    const lines = input.split('\n');
    lines.forEach((line: string, i: number) => {
      if (!line.includes('=>')) return;
      const ruleIdx = lines.slice(0, i).filter(l => l.includes('=>')).length;
      const m = document.createElement('div');
      m.className = firedRules.has(ruleIdx) ? 'my-dot-fired' : 'my-dot';
      m.textContent = '●';
      m.title = firedRules.has(ruleIdx) ? `FIRED: ${line.trim()}` : `Not fired: ${line.trim()}`;
      cm.setGutterMarker(i, 'my-gutter', m);
    });
  }, [input, firedRules]);

  // Loading a shared link
  useEffect(() => {
    const gistId = location.hash.match(/#gist=(.+)/)?.[1];
    if (gistId) {
      fetch(`https://api.github.com/gists/${gistId}`)
        .then(r => r.json())
        .then(d => { if (d.files?.['formula.n3']?.content) setInput(d.files['formula.n3'].content); });
      return;
    }
    const codeMatch = location.hash.match(/#code=(.+)/);
    if (codeMatch) {
      try {
        const binary = atob(codeMatch[1].replaceAll('-', '+').replaceAll('_', '/'));
	const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
	setInput(new TextDecoder().decode(bytes));
      } catch {}
    }
  }, []);

  function pick(id: string) {
    if (id === CUSTOM_ID) {
      setActiveId(CUSTOM_ID);
      setInput('');
      setOutput('');
      setError('');
      setStatus('Ready - paste your data');
      setFiredRules(new Set());
      return;
    }
    const ex = EXAMPLES.find(e => e.id === id);
    if (!ex) return;
    setActiveId(id);
    setInput(ex.n3);
    setOutput('');
    setError('');
    setStatus('Ready. Click Apply rules.');
    setFiredRules(new Set());
  }

  async function run() {
    setError(''); setStatus('Reasoning...');
    const start = performance.now();
    try {
      const mod: any = await import('eyeling/browser');
      const fn = mod.reasonStream || mod.reason || mod.default?.reasonStream;
      if (!fn) throw new Error('eyeling/browser has no reasonStream: ' + Object.keys(mod).join(', '));
      const result: any = fn(input, { proof: false });
      const resolved = result && typeof result.then === 'function' ? await result : result;
      const text = resolved?.closureN3 || resolved?.output || resolved?.n3 || (typeof resolved === 'string' ? resolved : '');
      if (!text) {
        setOutput('# Eyeling returned empty output.\n# Your rules may not have fired - check variable names match.');
      } else { setOutput(text); }

      const ruleBlocks = input.match(/\{[^}]*\}\s*=>\s*\{[^}]*\}\s*\./g) || [];
      let dataOnly = input;
      for (const block of ruleBlocks) {
        dataOnly = dataOnly.replace(block, '');
      }
      const dataLines = dataOnly.split('\n').map(l => l.trim()).filter(Boolean);
      const outputLines = text.split('\n').map((l: string) => l.trim()).filter(Boolean);
      const allLines = [...dataLines, ...outputLines];
      const fired = new Set<number>();
      ruleBlocks.forEach((rule, ruleIdx) => {
        const antecedent = rule.split('=>')[0] || '';
        const patterns = antecedent.replace(/[{}]/g, '').split('.').map(s => s.trim()).filter(Boolean);
        const matches = patterns.every((pat) => {
          const bracket = pat.match(/\[(.*?)\]/);
          if (bracket) {
            const inner = bracket[1].trim().split(/\s+/);
            const pred = inner[0];
            const obj = inner[1];
            return allLines.some(l => l.includes(pred) && l.includes(obj));
          }
          const parts = pat.split(/\s+/);
          if (parts.length < 3) return false;
          const [, pred, obj] = parts;
          if (pred === 'a') {
            return allLines.some(l => l.includes(` a ${obj}`));
          }
          return allLines.some(l => l.includes(`${pred} ${obj}`));
        });
        if (matches) fired.add(ruleIdx);
      });
      setFiredRules(fired);
      setTimeMs(performance.now() - start);
      setStatus(`Done. ${fired.size} / ${ruleBlocks.length} rules fired.`);
    } catch (e: any) {
      setError(e.message || String(e));
      setStatus('Failed.');
    }
  }

  return (
    <div className="n3-card">
      <div className="n3-group">
        <label className="n3-group-title" htmlFor="n3-example-select">Choose example</label>
        <select id="n3-example-select" className="n3-select" value={activeId} onChange={(e) => pick(e.target.value)}>
          <option value={CUSTOM_ID}>Paste custom data...</option>
          {GROUPS.map(group => (
            <optgroup key={group} label={group}>
              {EXAMPLES.filter(e => e.group === group).map(ex => (
                <option key={ex.id} value={ex.id}>{ex.title}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <p>{active.description}</p>

      <label>
        <textarea
          ref={textareaRef}
          defaultValue={input}
          rows={14}
          className="n3-main-textarea"
          onChange={(e) => {
            setInput(e.target.value);
            setFiredRules(new Set());
            setOutput('');
            setStatus('Ready - paste your data');
          }}
        />
      </label>
      <div className="n3-row">
        <button type="button" onClick={run} className="n3-btn-primary n3-btn-small">Apply rules</button>
      </div>
      <span>{status} {timeMs !== null && <>- <strong>{timeMs.toFixed(1)} ms</strong></>}</span>
      {error && <pre className="n3-error">{error}</pre>}
      <label>
        <pre className="n3-output-pre">{output || 'Click Apply rules.'}</pre>
      </label>
    </div>
  );
}
