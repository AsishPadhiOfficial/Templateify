import { useEffect, useMemo, useState } from 'react';

const CONFIG_KEY = 'templateify:ai-config:v1';

const defaultConfig = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  apiKey: '',
  temperature: 0.2
};

const PROVIDER_CONFIGS = {
  openai: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini'
  },
  gemini: {
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: 'gemini-flash-latest'
  }
};

const detectProvider = (key) => {
  const k = (key || '').trim();
  if (!k) return 'unknown';
  if (k.startsWith('AIzaSy')) return 'gemini';
  if (k.startsWith('sk-')) return 'openai';
  return 'unknown';
};

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const makeSnapshot = (state) => ({
  sections: deepClone(state.sections || []),
  globalStyles: { ...(state.globalStyles || {}) },
  seoData: { ...(state.seoData || {}) },
  customCode: { ...(state.customCode || {}) }
});

const extractFirstJsonObject = (text) => {
  if (!text) return null;
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return null;
};

const ensureValidState = (raw, fallback) => {
  const next = { ...fallback, ...raw };
  if (!Array.isArray(next.sections)) throw new Error('AI response must include sections array.');
  if (typeof next.globalStyles !== 'object' || !next.globalStyles) throw new Error('AI response must include globalStyles object.');
  if (typeof next.seoData !== 'object' || !next.seoData) throw new Error('AI response must include seoData object.');
  if (typeof next.customCode !== 'object' || !next.customCode) next.customCode = { ...fallback.customCode };
  return next;
};

const getMessageContent = (json) => {
  // OpenAI-compatible
  const openai = json?.choices?.[0]?.message?.content;
  if (typeof openai === 'string') return openai;

  // Gemini native
  const gemini = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof gemini === 'string') return gemini;

  // Fallback for array content
  const arr = json?.choices?.[0]?.message?.content || json?.candidates?.[0]?.content?.parts;
  if (Array.isArray(arr)) {
    return arr.map((c) => (typeof c === 'string' ? c : c?.text || '')).join('\n');
  }

  return '';
};

export default function AIAssistantPanel({ editorState, setEditorState }) {
  const [command, setCommand] = useState('');
  const [config, setConfig] = useState(() => {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return defaultConfig;
    try {
      return { ...defaultConfig, ...JSON.parse(raw) };
    } catch {
      return defaultConfig;
    }
  });
  const [showConfig, setShowConfig] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [previewState, setPreviewState] = useState(null);
  const [lockMap, setLockMap] = useState({});

  const provider = useMemo(() => detectProvider(config.apiKey), [config.apiKey]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    
    if (provider !== 'unknown') {
      const pc = PROVIDER_CONFIGS[provider];
      
      const isInitialDefault = config.endpoint === defaultConfig.endpoint && config.model === defaultConfig.model;
      const isOtherDefault = Object.values(PROVIDER_CONFIGS).some(c => 
        c.endpoint === config.endpoint && c.model === config.model && (c.endpoint !== pc.endpoint || c.model !== pc.model)
      );
      const isDeprecatedGemini = config.model === 'gemini-1.5-flash';
      // New: Also reset if the endpoint is a google URL but not correctly formatted for our native call
      const isIncorrectGoogleUrl = provider === 'gemini' && config.endpoint.includes('googleapis.com') && !config.endpoint.includes('models/');

      if (isInitialDefault || isOtherDefault || isDeprecatedGemini || isIncorrectGoogleUrl) {
        setConfig(prev => ({
          ...prev,
          endpoint: pc.endpoint,
          model: pc.model
        }));
      }
    }
  }, [provider, config.endpoint, config.model]);

  const canRun = useMemo(() => {
    return Boolean(config.apiKey && config.endpoint && config.model && command.trim());
  }, [config, command]);

  const applyNextState = (merged) => {
    setEditorState((prev) => {
      const prevSnapshot = makeSnapshot(prev);
      const next = {
        ...prev,
        sections: deepClone(merged.sections),
        globalStyles: { ...merged.globalStyles },
        seoData: { ...merged.seoData },
        customCode: { ...merged.customCode },
        selectedSection: merged.selectedSection || prev.selectedSection
      };

      const nextSnapshot = makeSnapshot(next);
      const history = prev.history.slice(0, prev.historyIndex + 1);
      const last = history[history.length - 1];
      if (!last || JSON.stringify(last) !== JSON.stringify(prevSnapshot)) {
        history.push(prevSnapshot);
      }
      history.push(nextSnapshot);
      if (history.length > 50) history.shift();

      return {
        ...next,
        history,
        historyIndex: history.length - 1
      };
    });
  };

  const runAi = async () => {
    if (!canRun || loading) return;
    setLoading(true);
    setStatus('Running AI command...');

    try {
      const systemPrompt = [
        'You are an expert website template editor.',
        'Given the current editor state and user command, return ONLY a JSON object for the updated state.',
        'Keep the response strictly valid JSON without markdown.',
        'Return keys: sections, globalStyles, seoData, customCode, selectedSection.',
        'Preserve schema compatibility and avoid deleting essential fields unless requested.'
      ].join(' ');

      const userPrompt = `User command:\n${command}\n\n` +
        `Current editor state JSON:\n${JSON.stringify({
          sections: editorState.sections,
          globalStyles: editorState.globalStyles,
          seoData: editorState.seoData,
          customCode: editorState.customCode,
          selectedSection: editorState.selectedSection
        })}`;

      const trimmedKey = (config.apiKey || '').trim();
      const provider = detectProvider(trimmedKey);
      let url = config.endpoint;
      let headers = { 'Content-Type': 'application/json' };
      let body = {};

      if (provider === 'gemini') {
        // Native Gemini API
        // Ensure model name doesn't have duplicate 'models/' prefix
        const cleanModel = config.model.replace(/^models\//, '');
        url = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${trimmedKey}`;
        body = {
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: Number(config.temperature) || 0.2,
            response_mime_type: "application/json"
          }
        };
      } else {
        // OpenAI or other OpenAI-compatible
        headers['Authorization'] = `Bearer ${config.apiKey}`;
        body = {
          model: config.model,
          temperature: Number(config.temperature) || 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(`AI API error (${res.status}): ${t.slice(0, 300)}`);
      }

      const json = await res.json();
      const content = getMessageContent(json);
      const jsonText = extractFirstJsonObject(content);
      if (!jsonText) throw new Error('AI did not return valid JSON.');

      const parsed = JSON.parse(jsonText);
      const merged = ensureValidState(parsed, {
        sections: editorState.sections,
        globalStyles: editorState.globalStyles,
        seoData: editorState.seoData,
        customCode: editorState.customCode,
        selectedSection: editorState.selectedSection
      });

      // Respect section locks (by section id)
      const lockedIds = new Set(Object.keys(lockMap).filter((k) => lockMap[k]));
      if (lockedIds.size > 0) {
        const prevById = new Map(editorState.sections.map((s) => [s.id, s]));
        merged.sections = merged.sections.map((s) => (lockedIds.has(s.id) && prevById.has(s.id) ? deepClone(prevById.get(s.id)) : s));
      }

      setPreviewState(merged);
      setStatus('AI draft ready. Review and apply when satisfied.');
    } catch (err) {
      setStatus(err?.message || 'Failed to run AI command.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--near-black)', fontWeight: 600 }}>AI Commands</div>
        <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setShowConfig((v) => !v)}>
          {showConfig ? 'Hide API Config' : 'API Config'}
        </button>
      </div>

      {showConfig && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, border: '1px solid var(--border-cream)', borderRadius: 14, backgroundColor: 'var(--parchment)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--near-black)' }}>API Key</label>
              {provider !== 'unknown' && (
                <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, backgroundColor: provider === 'gemini' ? '#e8f5e9' : '#e3f2fd', color: provider === 'gemini' ? '#2e7d32' : '#1565c0', fontWeight: 600, textTransform: 'uppercase' }}>
                  {provider === 'gemini' ? 'Google Gemini' : 'OpenAI'} Detected
                </span>
              )}
            </div>
            <input
              style={inputStyle}
              type="password"
              placeholder="sk-... or AIzaSy..."
              value={config.apiKey}
              onChange={(e) => setConfig((p) => ({ ...p, apiKey: e.target.value }))}
            />
            <div style={{ fontSize: 11, color: 'var(--olive-gray)' }}>
              Your key is stored locally in your browser and never sent to our servers.
            </div>
          </div>

          <div style={{ marginTop: 4 }}>
            <button 
              className="btn btn-ghost" 
              style={{ padding: '4px 0', fontSize: 11, textDecoration: 'underline', color: 'var(--olive-gray)' }}
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? 'Hide Advanced Settings' : 'Show Advanced Settings (Endpoint, Model)'}
            </button>
          </div>

          {showAdvanced && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4, padding: 10, borderRadius: 10, border: '1px solid var(--border-warm)', background: 'var(--ivory)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, color: 'var(--stone-gray)' }}>API Endpoint</label>
                <input
                  style={inputStyle}
                  placeholder="Endpoint (OpenAI-compatible)"
                  value={config.endpoint}
                  onChange={(e) => setConfig((p) => ({ ...p, endpoint: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: 11, color: 'var(--stone-gray)' }}>Model Name</label>
                <input
                  style={inputStyle}
                  placeholder="Model (e.g. gpt-4o, claude-3, etc.)"
                  value={config.model}
                  onChange={(e) => setConfig((p) => ({ ...p, model: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ fontSize: 11, color: 'var(--stone-gray)', width: 80 }}>Temperature</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.temperature}
                  onChange={(e) => setConfig((p) => ({ ...p, temperature: Number(e.target.value) }))}
                  style={{ flex: 1 }}
                />
                <span style={{ fontSize: 11, color: 'var(--stone-gray)' }}>{config.temperature}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <textarea
        value={command}
        onChange={(e) => setCommand(e.target.value)}
        placeholder="Example: Make this template look like a high-end fintech landing page. Update copy, colors, section order, and CTA."
        style={{ ...inputStyle, minHeight: 110, resize: 'vertical' }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 12, color: 'var(--stone-gray)', letterSpacing: 0.5, textTransform: 'uppercase' }}>Section Locks (AI cannot edit)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {editorState.sections.map((s) => (
            <label key={s.id} style={{ fontSize: 12, color: 'var(--olive-gray)', border: '1px solid var(--border-cream)', borderRadius: 999, padding: '6px 10px', background: 'var(--parchment)' }}>
              <input
                type="checkbox"
                checked={!!lockMap[s.id]}
                onChange={(e) => setLockMap((prev) => ({ ...prev, [s.id]: e.target.checked }))}
                style={{ marginRight: 6 }}
              />
              {s.label || s.type}
            </label>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>{status || 'Use your own API key. Data stays in your browser.'}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {previewState && (
            <button
              className="btn btn-secondary"
              onClick={() => {
                applyNextState(previewState);
                setPreviewState(null);
                setStatus('AI changes applied. Undo/redo is available.');
              }}
              style={{ padding: '8px 12px' }}
            >
              Apply Draft
            </button>
          )}
          <button className="btn btn-primary" disabled={!canRun || loading} onClick={runAi} style={{ padding: '8px 12px' }}>
            {loading ? 'Running...' : 'Generate Draft'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  border: '1px solid var(--border-warm)',
  borderRadius: 12,
  padding: '8px 12px',
  fontSize: 13,
  fontFamily: 'var(--font-sans)',
  backgroundColor: 'var(--ivory)',
  width: '100%'
};

