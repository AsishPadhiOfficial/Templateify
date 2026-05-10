import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { generateHTML } from '../../utils/htmlGenerator';
import { Maximize2, Minimize2 } from 'lucide-react';
import CenterCanvas from './CenterCanvas';

const AIAssistantPanel = lazy(() => import('./AIAssistantPanel'));

export default function RightPanel({ editorState, setEditorState, device }) {
  const [activeTab, setActiveTab] = useState('Content'); // Content | Style | Layout | SEO
  const prevSelectedSection = useRef(editorState.selectedSection);
  const [maximized, setMaximized] = useState(null); // 'css' | 'js' | 'head' | 'body' | 'html' | null
  const [heights, setHeights] = useState({
    css: 260,
    js: 260,
    head: 200,
    body: 200,
    html: 320
  });
  const [splitOpen, setSplitOpen] = useState(false);
  const [codePct, setCodePct] = useState(50); // right % width (code)
  const splitContainerRef = useRef(null);
  const [splitCodeView, setSplitCodeView] = useState('custom'); // custom | original | generated
  const [splitMaximized, setSplitMaximized] = useState(null);
  const [splitHeights, setSplitHeights] = useState({
    original: 520,
    generated: 520,
    css: 360,
    js: 360,
    head: 260,
    body: 260
  });
  const [fullHtmlDraft, setFullHtmlDraft] = useState('');
  const [fullHtmlError, setFullHtmlError] = useState('');
  const [qaPreset, setQaPreset] = useState('launch');
  const [qaResults, setQaResults] = useState([]);
  const [selectedHunks, setSelectedHunks] = useState({});
  const lastValidFullHtmlRef = useRef('');
  const [codeDeps, setCodeDeps] = useState(null);

  useEffect(() => {
    if (activeTab !== 'Code' && !splitOpen) return;
    let cancelled = false;
    (async () => {
      const [cmMod, cssMod, jsMod, htmlMod] = await Promise.all([
        import('@uiw/react-codemirror'),
        import('@codemirror/lang-css'),
        import('@codemirror/lang-javascript'),
        import('@codemirror/lang-html')
      ]);
      if (cancelled) return;
      setCodeDeps({
        CodeMirror: cmMod.default,
        langs: {
          css: cssMod.css,
          js: jsMod.javascript,
          html: htmlMod.html
        }
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, splitOpen]);

  // Auto-switch to Content tab when user clicks a different section
  useEffect(() => {
    if (editorState.selectedSection && editorState.selectedSection !== prevSelectedSection.current) {
      setActiveTab('Content');
    }
    prevSelectedSection.current = editorState.selectedSection;
  }, [editorState.selectedSection]);

  const activeSection = editorState.sections.find(s => s.id === editorState.selectedSection);

  const handleStyleChange = (key, value) => {
    setEditorState(prev => ({
      ...prev,
      globalStyles: { ...prev.globalStyles, [key]: value }
    }));
  };

  const handleContentChange = (key, value) => {
    if (!activeSection) return;
    setEditorState(prev => {
      const newSections = prev.sections.map(s => {
        if (s.id === activeSection.id) {
          return { ...s, content: { ...s.content, [key]: value } };
        }
        return s;
      });
      return { ...prev, sections: newSections };
    });
  };

  const handleSectionMetaChange = (key, value) => {
    if (!activeSection) return;
    setEditorState(prev => {
      const newSections = prev.sections.map(s => {
        if (s.id === activeSection.id) {
          return { ...s, [key]: value };
        }
        return s;
      });
      return { ...prev, sections: newSections };
    });
  };

  const tabs = ['Content', 'Style', 'Layout', 'SEO', 'Code', 'AI'];

  const fullHtml = useMemo(() => {
    try {
      return generateHTML(editorState, true);
    } catch {
      return '<!-- Failed to generate HTML -->';
    }
  }, [
    editorState?.templateId,
    editorState?.sections,
    editorState?.globalStyles,
    editorState?.seoData,
    editorState?.customCode
  ]);

  const originalHtml = useMemo(() => {
    try {
      const baseState = {
        ...editorState,
        customCode: { head: '', css: '', js: '', body: '', jsEnabled: false }
      };
      return generateHTML(baseState, true);
    } catch {
      return '<!-- Failed to generate original HTML -->';
    }
  }, [
    editorState?.templateId,
    editorState?.sections,
    editorState?.globalStyles,
    editorState?.seoData
  ]);

  const updateCustomCode = (key, value) => {
    setEditorState(prev => ({
      ...prev,
      customCode: { ...(prev.customCode || { head: '', css: '', js: '', body: '', jsEnabled: true }), [key]: value }
    }));
  };
  const hasFullHtmlOverride = !!String(editorState.customCode?.fullHtml || '').trim();
  const originalEditableSource = hasFullHtmlOverride ? (editorState.customCode?.fullHtml || '') : originalHtml;

  useEffect(() => {
    setFullHtmlDraft(originalEditableSource);
    if (hasFullHtmlOverride && isLikelyValidHtml(editorState.customCode?.fullHtml || '')) {
      lastValidFullHtmlRef.current = editorState.customCode?.fullHtml || '';
      setFullHtmlError('');
    }
  }, [originalEditableSource, hasFullHtmlOverride, editorState.customCode?.fullHtml]);

  const handleOriginalHtmlChange = (value) => {
    setFullHtmlDraft(value);
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      setFullHtmlError('');
      updateCustomCode('fullHtml', '');
      return;
    }

    const validation = validateHtmlString(value);
    if (validation.ok) {
      setFullHtmlError('');
      lastValidFullHtmlRef.current = value;
      updateCustomCode('fullHtml', value);
    } else {
      setFullHtmlError(validation.reason || 'Invalid HTML');
    }
  };

  const handleRecoverHtml = () => {
    const fallback = lastValidFullHtmlRef.current || originalHtml;
    setFullHtmlDraft(fallback);
    setFullHtmlError('');
    updateCustomCode('fullHtml', fallback === originalHtml ? '' : fallback);
  };

  const diffModel = useMemo(() => {
    const edited = String(fullHtmlDraft || originalEditableSource || '');
    return computeDiffHunksLcs(originalHtml, edited);
  }, [originalHtml, fullHtmlDraft, originalEditableSource]);

  useEffect(() => {
    if (!diffModel?.hunks?.length) {
      setSelectedHunks({});
      return;
    }
    setSelectedHunks((prev) => {
      const next = {};
      diffModel.hunks.forEach((h) => {
        next[h.id] = prev[h.id] ?? true;
      });
      return next;
    });
  }, [diffModel]);

  const applySelectedHunks = () => {
    const merged = applySelectedHunksToOps(diffModel.ops, selectedHunks);
    handleOriginalHtmlChange(merged);
  };

  const runQa = () => {
    const htmlToCheck = fullHtml;
    const results = runTemplateQaPreset(qaPreset, {
      html: htmlToCheck,
      seoData: editorState.seoData,
      sections: editorState.sections
    });
    setQaResults(results);
  };

  return (
    <>
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-cream)' }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: '16px 0',
              fontSize: '13px',
              fontWeight: 500,
              color: activeTab === tab ? 'var(--near-black)' : 'var(--olive-gray)',
              borderBottom: activeTab === tab ? '2px solid var(--terracotta)' : '2px solid transparent',
              backgroundColor: 'transparent'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {activeTab === 'Content' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {!activeSection ? (
              <div style={{ color: 'var(--olive-gray)', textAlign: 'center', marginTop: '40px' }}>
                Select a section to edit its content.
              </div>
            ) : (
              <>
                <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--near-black)' }}>{activeSection.type} Content</h4>
                <Section title="Section settings">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>Section Label (optional)</label>
                    <input
                      type="text"
                      value={activeSection.label || ''}
                      onChange={(e) => handleSectionMetaChange('label', e.target.value)}
                      style={inputStyle}
                      placeholder="Shown in sections list"
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>Anchor (optional)</label>
                    <input
                      type="text"
                      value={activeSection.anchor || ''}
                      onChange={(e) => handleSectionMetaChange('anchor', e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. features, about, contact"
                    />
                  </div>
                </Section>
                {activeSection.type === 'ResumeDocument' ? (
                  <>
                    <button className="btn btn-secondary" onClick={() => window.print()} style={{ alignSelf: 'flex-start' }}>
                      Print / Save as PDF
                    </button>
                    {['name', 'role', 'contact', 'summary', 'skills', 'experience', 'projects', 'education', 'certifications'].map((key) => (
                      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--olive-gray)', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </label>
                        <textarea
                          value={activeSection.content[key] || ''}
                          onChange={(e) => handleContentChange(key, e.target.value)}
                          style={{ ...inputStyle, minHeight: key === 'experience' || key === 'projects' ? '120px' : '72px', resize: 'vertical' }}
                        />
                      </div>
                    ))}
                  </>
                ) : (
                  Object.keys(activeSection.content).map(key => (
                    <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--olive-gray)', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                      {key.includes('image') || key.includes('img') ? (
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input
                            type="text"
                            value={activeSection.content[key]}
                            onChange={(e) => handleContentChange(key, e.target.value)}
                            style={{ ...inputStyle, flex: 1 }}
                            placeholder="Image URL or upload"
                          />
                          <label
                            className="btn btn-secondary"
                            style={{ padding: '8px 10px', fontSize: 12, whiteSpace: 'nowrap' }}
                            title="Upload image"
                          >
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    handleContentChange(key, reader.result);
                                  }
                                };
                                reader.readAsDataURL(file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                      ) : (
                        <textarea 
                          value={activeSection.content[key]} 
                          onChange={(e) => handleContentChange(key, e.target.value)}
                          style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
                        />
                      )}
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'Style' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Section title="Colors">
              <ColorPicker label="Primary Color" value={editorState.globalStyles.primaryColor} onChange={(v) => handleStyleChange('primaryColor', v)} />
              <ColorPicker label="Secondary Color" value={editorState.globalStyles.secondaryColor} onChange={(v) => handleStyleChange('secondaryColor', v)} />
              <ColorPicker label="Background" value={editorState.globalStyles.backgroundColor} onChange={(v) => handleStyleChange('backgroundColor', v)} />
              <ColorPicker label="Text Color" value={editorState.globalStyles.textColor} onChange={(v) => handleStyleChange('textColor', v)} />
            </Section>

            <Section title="Typography">
              <Select 
                label="Heading Font" 
                value={editorState.globalStyles.headingFont} 
                onChange={(v) => handleStyleChange('headingFont', v)}
                options={['Georgia', 'Playfair Display', 'Lora', 'Merriweather', 'Cormorant Garamond', 'DM Serif Display', 'Fraunces', 'Inter', 'Roboto']}
              />
              <Select 
                label="Body Font" 
                value={editorState.globalStyles.bodyFont} 
                onChange={(v) => handleStyleChange('bodyFont', v)}
                options={['DM Sans', 'Plus Jakarta Sans', 'Outfit', 'Sora', 'Nunito', 'Inter', 'Roboto', 'Work Sans', 'Source Serif Pro']}
              />
              <RangeSlider
                label="Base Font Size"
                value={editorState.globalStyles.bodySize || 16}
                onChange={(v) => handleStyleChange('bodySize', parseInt(v))}
                min={12}
                max={20}
              />
              <RangeSlider
                label="Line Height (×100)"
                value={Math.round((editorState.globalStyles.lineHeight || 1.6) * 100)}
                onChange={(v) => handleStyleChange('lineHeight', parseInt(v) / 100)}
                min={120}
                max={200}
              />
              <RangeSlider
                label="Heading Scale (×100)"
                value={Math.round((editorState.globalStyles.headingScale || 1.0) * 100)}
                onChange={(v) => handleStyleChange('headingScale', parseInt(v) / 100)}
                min={80}
                max={130}
              />
              <RangeSlider
                label="Mobile Type Scale (×100)"
                value={Math.round((editorState.globalStyles.mobileTypeScale || 0.92) * 100)}
                onChange={(v) => handleStyleChange('mobileTypeScale', parseInt(v) / 100)}
                min={80}
                max={110}
              />
            </Section>

            <Section title="Spacing & Borders">
              <RangeSlider 
                label="Section Padding" 
                value={editorState.globalStyles.sectionPadding} 
                onChange={(v) => handleStyleChange('sectionPadding', parseInt(v))} 
                min={40} max={160} 
              />
              <RangeSlider 
                label="Border Radius" 
                value={editorState.globalStyles.borderRadius} 
                onChange={(v) => handleStyleChange('borderRadius', parseInt(v))} 
                min={0} max={32} 
              />
            </Section>
          </div>
        )}

        {activeTab === 'Layout' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Section title="Container Layout">
              <Select 
                label="Max Width" 
                value={editorState.globalStyles.maxWidth || '1200px'} 
                onChange={(v) => handleStyleChange('maxWidth', v)}
                options={['800px', '1000px', '1200px', '1400px', '100%']}
              />
              <Select 
                label="Global Alignment" 
                value={editorState.globalStyles.alignment || 'left'} 
                onChange={(v) => handleStyleChange('alignment', v)}
                options={['left', 'center', 'right']}
              />
            </Section>

            {activeSection && (
              <Section title="Mobile tuning (per section)">
                <RangeSlider
                  label="Mobile padding scale"
                  value={Math.round(((activeSection.mobilePadScale || 1) * 100))}
                  onChange={(v) => {
                    const scale = Math.min(1.4, Math.max(0.6, parseInt(v) / 100));
                    handleSectionMetaChange('mobilePadScale', scale);
                  }}
                  min={60}
                  max={140}
                />
              </Section>
            )}
          </div>
        )}

        {activeTab === 'SEO' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>Page Title</label>
              <input type="text" value={editorState.seoData.title || ''} onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, title: e.target.value } }))} style={inputStyle} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>Meta Description</label>
              <textarea value={editorState.seoData.description || ''} onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, description: e.target.value } }))} style={{ ...inputStyle, minHeight: '80px' }} />
            </div>
            <Section title="Social sharing">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>Site URL (for sitemap)</label>
                <input
                  type="text"
                  value={editorState.seoData.siteUrl || ''}
                  onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, siteUrl: e.target.value } }))}
                  style={inputStyle}
                  placeholder="https://yourdomain.com"
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>OG Title</label>
                <input
                  type="text"
                  value={editorState.seoData.ogTitle || ''}
                  onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, ogTitle: e.target.value } }))}
                  style={inputStyle}
                  placeholder="Overrides Page Title for social previews"
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>OG Description</label>
                <textarea
                  value={editorState.seoData.ogDescription || ''}
                  onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, ogDescription: e.target.value } }))}
                  style={{ ...inputStyle, minHeight: '70px' }}
                  placeholder="Overrides Meta Description for social previews"
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>OG Image URL</label>
                <input
                  type="text"
                  value={editorState.seoData.ogImage || ''}
                  onChange={(e) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, ogImage: e.target.value } }))}
                  style={inputStyle}
                  placeholder="https://.../image.png"
                />
              </div>
              <Select
                label="Twitter Card"
                value={editorState.seoData.twitterCard || 'summary_large_image'}
                onChange={(v) => setEditorState(prev => ({ ...prev, seoData: { ...prev.seoData, twitterCard: v } }))}
                options={['summary', 'summary_large_image']}
              />
            </Section>
          </div>
        )}

        {activeTab === 'Code' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
                Tip: open Split View for side-by-side preview.
              </div>
              <button className="btn btn-secondary" style={{ padding: '8px 10px', fontSize: 12 }} onClick={() => setSplitOpen(true)}>
                Split View
              </button>
            </div>
            <Section title="Template QA presets">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  value={qaPreset}
                  onChange={(e) => setQaPreset(e.target.value)}
                  style={{ ...inputStyle, maxWidth: 220 }}
                >
                  <option value="launch">Launch readiness</option>
                  <option value="seo">SEO essentials</option>
                  <option value="a11y">Accessibility basics</option>
                </select>
                <button className="btn btn-secondary" style={{ padding: '8px 10px', fontSize: 12 }} onClick={runQa}>
                  Run QA
                </button>
              </div>
              {qaResults.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {qaResults.map((r, idx) => (
                    <div
                      key={`${r.message}-${idx}`}
                      style={{
                        border: '1px solid var(--border-cream)',
                        borderRadius: 10,
                        padding: '8px 10px',
                        background: r.level === 'error' ? 'rgba(185, 28, 28, 0.08)' : r.level === 'warn' ? 'rgba(180, 83, 9, 0.08)' : 'rgba(22, 163, 74, 0.08)',
                        fontSize: 12
                      }}
                    >
                      <strong style={{ textTransform: 'uppercase', marginRight: 8 }}>{r.level}</strong>
                      {r.message}
                    </div>
                  ))}
                </div>
              )}
            </Section>
            <Section title="Custom CSS">
              <EditorBox
                title="Custom CSS"
                isMaximized={maximized === 'css'}
                onToggleMax={() => setMaximized((v) => (v === 'css' ? null : 'css'))}
                height={heights.css}
                onHeightChange={(h) => setHeights((p) => ({ ...p, css: h }))}
              >
                <CodeEditor
                  codeDeps={codeDeps}
                  value={editorState.customCode?.css || ''}
                  height="100%"
                  extensions={codeDeps ? [codeDeps.langs.css()] : []}
                  onChange={(value) => updateCustomCode('css', value)}
                  basicSetup={{ lineNumbers: true, foldGutter: false }}
                />
              </EditorBox>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost" onClick={() => updateCustomCode('css', '')} style={{ padding: '8px 10px', fontSize: 12 }}>
                  Reset CSS
                </button>
              </div>
            </Section>

            <Section title="Custom JavaScript">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <label style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
                  <input
                    type="checkbox"
                    checked={editorState.customCode?.jsEnabled !== false}
                    onChange={(e) => updateCustomCode('jsEnabled', e.target.checked)}
                    style={{ marginRight: 8 }}
                  />
                  Enable custom JS
                </label>
                <button className="btn btn-ghost" onClick={() => updateCustomCode('js', '')} style={{ padding: '8px 10px', fontSize: 12 }}>
                  Reset JS
                </button>
              </div>
              <EditorBox
                title="Custom JS"
                isMaximized={maximized === 'js'}
                onToggleMax={() => setMaximized((v) => (v === 'js' ? null : 'js'))}
                height={heights.js}
                onHeightChange={(h) => setHeights((p) => ({ ...p, js: h }))}
              >
                <CodeEditor
                  codeDeps={codeDeps}
                  value={editorState.customCode?.js || ''}
                  height="100%"
                  extensions={codeDeps ? [codeDeps.langs.js({ jsx: false, typescript: false })] : []}
                  onChange={(value) => updateCustomCode('js', value)}
                  basicSetup={{ lineNumbers: true, foldGutter: false }}
                />
              </EditorBox>
            </Section>

            <Section title="Custom <head> (meta, analytics, etc.)">
              <EditorBox
                title="Custom head"
                isMaximized={maximized === 'head'}
                onToggleMax={() => setMaximized((v) => (v === 'head' ? null : 'head'))}
                height={heights.head}
                onHeightChange={(h) => setHeights((p) => ({ ...p, head: h }))}
              >
                <CodeEditor
                  codeDeps={codeDeps}
                  value={editorState.customCode?.head || ''}
                  height="100%"
                  extensions={codeDeps ? [codeDeps.langs.html()] : []}
                  onChange={(value) => updateCustomCode('head', value)}
                  basicSetup={{ lineNumbers: true, foldGutter: false }}
                />
              </EditorBox>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost" onClick={() => updateCustomCode('head', '')} style={{ padding: '8px 10px', fontSize: 12 }}>
                  Reset Head
                </button>
              </div>
            </Section>

            <Section title="Extra HTML (appended at end of body)">
              <EditorBox
                title="Body HTML"
                isMaximized={maximized === 'body'}
                onToggleMax={() => setMaximized((v) => (v === 'body' ? null : 'body'))}
                height={heights.body}
                onHeightChange={(h) => setHeights((p) => ({ ...p, body: h }))}
              >
                <CodeEditor
                  codeDeps={codeDeps}
                  value={editorState.customCode?.body || ''}
                  height="100%"
                  extensions={codeDeps ? [codeDeps.langs.html()] : []}
                  onChange={(value) => updateCustomCode('body', value)}
                  basicSetup={{ lineNumbers: true, foldGutter: false }}
                />
              </EditorBox>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost" onClick={() => updateCustomCode('body', '')} style={{ padding: '8px 10px', fontSize: 12 }}>
                  Reset Body HTML
                </button>
              </div>
            </Section>

            <Section title="Live Generated HTML (read-only)">
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '8px 10px', fontSize: '12px' }}
                  onClick={() => navigator.clipboard?.writeText(fullHtml)}
                >
                  Copy HTML
                </button>
              </div>
              <EditorBox
                title="Generated HTML"
                isMaximized={maximized === 'html'}
                onToggleMax={() => setMaximized((v) => (v === 'html' ? null : 'html'))}
                height={heights.html}
                onHeightChange={(h) => setHeights((p) => ({ ...p, html: h }))}
              >
                <CodeEditor
                  codeDeps={codeDeps}
                  value={fullHtml}
                  height="100%"
                  editable={false}
                  extensions={codeDeps ? [codeDeps.langs.html()] : []}
                  basicSetup={{ lineNumbers: true, foldGutter: false }}
                />
              </EditorBox>
            </Section>
          </div>
        )}

        {activeTab === 'AI' && (
          <Suspense fallback={<div style={{ color: 'var(--olive-gray)', fontSize: 13 }}>Loading AI tools…</div>}>
            <AIAssistantPanel editorState={editorState} setEditorState={setEditorState} />
          </Suspense>
        )}
      </div>

      {splitOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20,20,19,0.65)',
            backdropFilter: 'blur(8px)',
            zIndex: 2500,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--near-black)', color: 'white' }}>
            <div style={{ fontFamily: 'var(--font-serif)' }}>Split View (Code + Preview)</div>
            <button className="btn btn-ghost" style={{ color: 'white' }} onClick={() => setSplitOpen(false)}>
              Close
            </button>
          </div>

          <div
            ref={splitContainerRef}
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: `${100 - codePct}% 10px ${codePct}%`,
              gap: 0,
              padding: 12,
              overflow: 'hidden'
            }}
          >
            <div style={{ background: 'var(--ivory)', borderRadius: 12, border: '1px solid var(--border-cream)', overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ padding: 12, borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Preview</div>
                <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>{device}</div>
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <CenterCanvas editorState={editorState} setEditorState={setEditorState} device={device} isPreviewMode={true} />
              </div>
            </div>

            <div
              title="Drag to resize"
              style={{
                cursor: 'col-resize',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.12)'
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                const el = splitContainerRef.current;
                if (!el) return;
                const startX = e.clientX;
                const rect = el.getBoundingClientRect();
                const startPct = codePct;
                const onMove = (ev) => {
                  const dx = ev.clientX - startX;
                  const next = ((startPct / 100) * rect.width - dx) / rect.width * 100;
                  setCodePct(Math.max(25, Math.min(75, Math.round(next))));
                };
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
            />

            <div style={{ background: 'var(--ivory)', borderRadius: 12, border: '1px solid var(--border-cream)', overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ padding: 12, borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Code</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <select
                    value={splitCodeView}
                    onChange={(e) => setSplitCodeView(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: 10, border: '1px solid var(--border-warm)', background: 'var(--ivory)', fontSize: 12 }}
                  >
                    <option value="custom">Custom code</option>
                    <option value="original">Original (base) HTML</option>
                    <option value="generated">Generated HTML</option>
                    <option value="diff">Diff (original vs edited)</option>
                  </select>
                  {splitCodeView === 'original' && hasFullHtmlOverride && (
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '6px 10px', fontSize: 12 }}
                      onClick={() => updateCustomCode('fullHtml', '')}
                      title="Reset to generated base template HTML"
                    >
                      Reset override
                    </button>
                  )}
                  <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>{100 - codePct}% / {codePct}%</div>
                </div>
              </div>

              <div style={{ padding: 12, overflowY: 'auto', flex: 1, minHeight: 0 }}>
                {splitCodeView === 'original' && (
                  <>
                    <div style={{ marginBottom: 8, fontSize: 12, color: 'var(--olive-gray)' }}>
                      Edit this HTML directly. Your changes will override template rendering until you reset.
                    </div>
                    {fullHtmlError && (
                      <div style={{ marginBottom: 8, padding: '8px 10px', borderRadius: 10, background: 'rgba(185, 28, 28, 0.08)', border: '1px solid rgba(185, 28, 28, 0.25)', fontSize: 12, color: '#7f1d1d' }}>
                        Invalid HTML: {fullHtmlError}. Preview/export kept on last valid version.
                      </div>
                    )}
                    <EditorBox
                      title="Original (base) HTML"
                      isMaximized={splitMaximized === 'original'}
                      onToggleMax={() => setSplitMaximized((v) => (v === 'original' ? null : 'original'))}
                      height={splitHeights.original}
                      onHeightChange={(h) => setSplitHeights((p) => ({ ...p, original: h }))}
                    >
                      <CodeEditor
                        codeDeps={codeDeps}
                        value={fullHtmlDraft}
                        height="100%"
                        extensions={codeDeps ? [codeDeps.langs.html()] : []}
                        onChange={handleOriginalHtmlChange}
                        basicSetup={{ lineNumbers: true, foldGutter: false }}
                      />
                    </EditorBox>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button className="btn btn-ghost" style={{ padding: '8px 10px', fontSize: 12 }} onClick={handleRecoverHtml}>
                        Recover last valid
                      </button>
                    </div>
                  </>
                )}

                {splitCodeView === 'generated' && (
                  <EditorBox
                    title="Generated HTML"
                    isMaximized={splitMaximized === 'generated'}
                    onToggleMax={() => setSplitMaximized((v) => (v === 'generated' ? null : 'generated'))}
                    height={splitHeights.generated}
                    onHeightChange={(h) => setSplitHeights((p) => ({ ...p, generated: h }))}
                  >
                    <CodeEditor codeDeps={codeDeps} value={fullHtml} height="100%" editable={false} extensions={codeDeps ? [codeDeps.langs.html()] : []} basicSetup={{ lineNumbers: true, foldGutter: false }} />
                  </EditorBox>
                )}

                {splitCodeView === 'custom' && (
                  <>
                    <Section title="Custom CSS">
                      <EditorBox
                        title="Custom CSS"
                        isMaximized={splitMaximized === 'css'}
                        onToggleMax={() => setSplitMaximized((v) => (v === 'css' ? null : 'css'))}
                        height={Math.max(320, splitHeights.css)}
                        onHeightChange={(h) => setSplitHeights((p) => ({ ...p, css: h }))}
                      >
                        <CodeEditor codeDeps={codeDeps} value={editorState.customCode?.css || ''} height="100%" extensions={codeDeps ? [codeDeps.langs.css()] : []} onChange={(value) => updateCustomCode('css', value)} basicSetup={{ lineNumbers: true, foldGutter: false }} />
                      </EditorBox>
                    </Section>

                    <Section title="Custom JavaScript">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                        <label style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
                          <input type="checkbox" checked={editorState.customCode?.jsEnabled !== false} onChange={(e) => updateCustomCode('jsEnabled', e.target.checked)} style={{ marginRight: 8 }} />
                          Enable custom JS
                        </label>
                      </div>
                      <EditorBox
                        title="Custom JS"
                        isMaximized={splitMaximized === 'js'}
                        onToggleMax={() => setSplitMaximized((v) => (v === 'js' ? null : 'js'))}
                        height={Math.max(320, splitHeights.js)}
                        onHeightChange={(h) => setSplitHeights((p) => ({ ...p, js: h }))}
                      >
                        <CodeEditor codeDeps={codeDeps} value={editorState.customCode?.js || ''} height="100%" extensions={codeDeps ? [codeDeps.langs.js({ jsx: false, typescript: false })] : []} onChange={(value) => updateCustomCode('js', value)} basicSetup={{ lineNumbers: true, foldGutter: false }} />
                      </EditorBox>
                    </Section>

                    <Section title="Custom head">
                      <EditorBox
                        title="Custom head"
                        isMaximized={splitMaximized === 'head'}
                        onToggleMax={() => setSplitMaximized((v) => (v === 'head' ? null : 'head'))}
                        height={Math.max(220, splitHeights.head)}
                        onHeightChange={(h) => setSplitHeights((p) => ({ ...p, head: h }))}
                      >
                        <CodeEditor codeDeps={codeDeps} value={editorState.customCode?.head || ''} height="100%" extensions={codeDeps ? [codeDeps.langs.html()] : []} onChange={(value) => updateCustomCode('head', value)} basicSetup={{ lineNumbers: true, foldGutter: false }} />
                      </EditorBox>
                    </Section>

                    <Section title="Body HTML">
                      <EditorBox
                        title="Body HTML"
                        isMaximized={splitMaximized === 'body'}
                        onToggleMax={() => setSplitMaximized((v) => (v === 'body' ? null : 'body'))}
                        height={Math.max(220, splitHeights.body)}
                        onHeightChange={(h) => setSplitHeights((p) => ({ ...p, body: h }))}
                      >
                        <CodeEditor codeDeps={codeDeps} value={editorState.customCode?.body || ''} height="100%" extensions={codeDeps ? [codeDeps.langs.html()] : []} onChange={(value) => updateCustomCode('body', value)} basicSetup={{ lineNumbers: true, foldGutter: false }} />
                      </EditorBox>
                    </Section>
                  </>
                )}

                {splitCodeView === 'diff' && (
                  <div style={{ border: '1px solid var(--border-cream)', borderRadius: 12, overflow: 'hidden', background: 'var(--ivory)' }}>
                    <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
                        Diff hunks (LCS): Original (left) vs Edited (right)
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => {
                            const next = {};
                            diffModel.hunks.forEach((h) => { next[h.id] = true; });
                            setSelectedHunks(next);
                          }}
                        >
                          Select all
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={applySelectedHunks}
                        >
                          Apply selected hunks
                        </button>
                      </div>
                    </div>
                    <div style={{ maxHeight: 560, overflow: 'auto' }}>
                      {diffModel.hunks.length === 0 && (
                        <div style={{ padding: 12, fontSize: 12, color: 'var(--olive-gray)' }}>No differences.</div>
                      )}
                      {diffModel.hunks.map((hunk) => (
                        <div key={hunk.id} style={{ borderTop: '1px solid var(--border-cream)' }}>
                          <div style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--parchment)' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--near-black)' }}>
                              <input
                                type="checkbox"
                                checked={!!selectedHunks[hunk.id]}
                                onChange={(e) => setSelectedHunks((prev) => ({ ...prev, [hunk.id]: e.target.checked }))}
                              />
                              {hunk.summary}
                            </label>
                          </div>
                          {hunk.rows.map((row) => (
                            <div
                              key={row.key}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: 0,
                                borderTop: '1px solid var(--border-cream)',
                                background: row.type === 'add'
                                  ? 'rgba(22, 163, 74, 0.08)'
                                  : row.type === 'remove'
                                    ? 'rgba(185, 28, 28, 0.08)'
                                    : 'transparent'
                              }}
                            >
                              <pre style={{ margin: 0, padding: '6px 8px', borderRight: '1px solid var(--border-cream)', fontSize: 11, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{row.left}</pre>
                              <pre style={{ margin: 0, padding: '6px 8px', fontSize: 11, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{row.right}</pre>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Helpers
const inputStyle = {
  border: '1px solid var(--border-warm)',
  borderRadius: '12px',
  padding: '8px 12px',
  fontSize: '13px',
  fontFamily: 'var(--font-sans)',
  backgroundColor: 'var(--ivory)',
  width: '100%'
};

const Section = ({ title, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <h4 style={{ margin: 0, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--stone-gray)' }}>{title}</h4>
    {children}
  </div>
);

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const EditorBox = ({ title, height, onHeightChange, isMaximized, onToggleMax, children }) => {
  const boxHeight = isMaximized ? 520 : height;
  return (
    <div style={{ border: '1px solid var(--border-cream)', borderRadius: 12, overflow: 'hidden', background: 'var(--ivory)' }}>
      <div
        style={{
          padding: '10px 12px',
          borderBottom: '1px solid var(--border-cream)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10
        }}
      >
        <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>{title}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {!isMaximized && (
            <>
              <button
                className="btn btn-ghost"
                style={{ padding: '6px 10px', fontSize: 12 }}
                onClick={() => {
                  const viewport = typeof window !== 'undefined' ? window.innerHeight : 900;
                  const next = clamp(Math.round(viewport * 0.62), 180, 720);
                  onHeightChange(next);
                }}
              >
                Fit
              </button>
              <button
                className="btn btn-ghost"
                style={{ padding: '6px 10px', fontSize: 12 }}
                onClick={() => onHeightChange(clamp(height + 120, 180, 720))}
              >
                Bigger
              </button>
              <button
                className="btn btn-ghost"
                style={{ padding: '6px 10px', fontSize: 12 }}
                onClick={() => onHeightChange(clamp(height - 120, 180, 720))}
              >
                Smaller
              </button>
            </>
          )}
          <button className="btn btn-ghost" style={{ padding: 6 }} onClick={onToggleMax} title="Maximize">
            {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      <div
        style={{
          height: boxHeight,
          resize: isMaximized ? 'none' : 'vertical',
          overflow: 'auto',
          overscrollBehavior: 'contain'
        }}
        onWheelCapture={(e) => {
          const host = e.currentTarget;
          const cmScroller = host.querySelector('.cm-scroller');
          const target = cmScroller || host;
          if (!target) return;
          const canScroll = target.scrollHeight > target.clientHeight;
          if (!canScroll) return;
          target.scrollTop += e.deltaY;
          e.preventDefault();
        }}
        onMouseUp={(e) => {
          if (isMaximized) return;
          const next = e.currentTarget.getBoundingClientRect().height;
          onHeightChange(clamp(Math.round(next), 180, 720));
        }}
      >
        {children}
      </div>
    </div>
  );
};

const ColorPicker = ({ label, value, onChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <label style={{ fontSize: '13px', color: 'var(--near-black)' }}>{label}</label>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} style={{ width: '24px', height: '24px', padding: 0, border: 'none', borderRadius: '4px', cursor: 'pointer' }} />
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, width: '80px', padding: '4px 8px' }} />
    </div>
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{ fontSize: '13px', color: 'var(--near-black)' }}>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const RangeSlider = ({ label, value, onChange, min, max }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <label style={{ fontSize: '13px', color: 'var(--near-black)' }}>{label}</label>
      <span style={{ fontSize: '12px', color: 'var(--olive-gray)' }}>{value}px</span>
    </div>
    <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(e.target.value)} style={{ width: '100%', accentColor: 'var(--terracotta)' }} />
  </div>
);

function CodeEditor({ codeDeps, ...props }) {
  if (!codeDeps?.CodeMirror) {
    return (
      <div
        style={{
          height: props.height || 220,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--olive-gray)',
          fontSize: 13,
          background: 'var(--parchment)'
        }}
      >
        Loading editor…
      </div>
    );
  }
  const CM = codeDeps.CodeMirror;
  return <CM {...props} />;
}

function validateHtmlString(html) {
  const text = String(html || '').trim();
  if (!text) return { ok: true };
  if (typeof window === 'undefined' || !window.DOMParser) return { ok: true };
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');
    const parserErrors = doc.querySelectorAll('parsererror');
    if (parserErrors.length > 0) {
      return { ok: false, reason: parserErrors[0]?.textContent?.slice(0, 160) || 'Parser error' };
    }
    if (!doc.querySelector('html') || !doc.querySelector('body')) {
      return { ok: false, reason: 'Missing <html> or <body> root structure' };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: error?.message || 'Unknown parse error' };
  }
}

function isLikelyValidHtml(html) {
  return validateHtmlString(html).ok;
}

function computeDiffHunksLcs(original, edited) {
  const left = String(original || '').split('\n');
  const right = String(edited || '').split('\n');
  const ops = computeLcsOps(left, right);

  const hunks = [];
  const context = 2;
  let i = 0;
  let hunkIdx = 0;

  while (i < ops.length) {
    while (i < ops.length && ops[i].type === 'same') i += 1;
    if (i >= ops.length) break;

    const changeStart = i;
    while (i < ops.length && ops[i].type !== 'same') i += 1;
    const changeEnd = i;
    const viewStart = Math.max(0, changeStart - context);
    const viewEnd = Math.min(ops.length, changeEnd + context);
    const rows = ops.slice(viewStart, viewEnd).map((op, idx) => ({
      key: `h-${hunkIdx}-${idx}-${op.type}`,
      type: op.type,
      left: op.type === 'add' ? '' : op.left,
      right: op.type === 'remove' ? '' : op.right
    }));
    const addCount = ops.slice(changeStart, changeEnd).filter((op) => op.type === 'add').length;
    const removeCount = ops.slice(changeStart, changeEnd).filter((op) => op.type === 'remove').length;
    hunks.push({
      id: `hunk-${hunkIdx}`,
      start: changeStart,
      end: changeEnd,
      summary: `Hunk ${hunkIdx + 1}: +${addCount} / -${removeCount}`,
      rows
    });
    hunkIdx += 1;
  }

  return { ops, hunks };
}

function computeLcsOps(left, right) {
  const m = left.length;
  const n = right.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = left[i] === right[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const ops = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (left[i] === right[j]) {
      ops.push({ type: 'same', left: left[i], right: right[j] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'remove', left: left[i], right: '' });
      i += 1;
    } else {
      ops.push({ type: 'add', left: '', right: right[j] });
      j += 1;
    }
  }
  while (i < m) {
    ops.push({ type: 'remove', left: left[i], right: '' });
    i += 1;
  }
  while (j < n) {
    ops.push({ type: 'add', left: '', right: right[j] });
    j += 1;
  }
  return ops;
}

function applySelectedHunksToOps(ops, selectedHunks) {
  const output = [];
  let hunkIdx = 0;
  let inChange = false;

  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (op.type === 'same') {
      if (op.left !== undefined) output.push(op.left);
      inChange = false;
      continue;
    }

    if (!inChange) {
      inChange = true;
      hunkIdx += 1;
    }
    const selected = !!selectedHunks[`hunk-${hunkIdx - 1}`];
    if (op.type === 'add') {
      if (selected) output.push(op.right);
    } else if (op.type === 'remove') {
      if (!selected) output.push(op.left);
    }
  }
  return output.join('\n');
}

function runTemplateQaPreset(preset, { html, seoData, sections }) {
  const results = [];
  const text = String(html || '');
  const parser = typeof window !== 'undefined' && window.DOMParser ? new DOMParser() : null;
  const doc = parser ? parser.parseFromString(text, 'text/html') : null;
  const push = (level, message) => results.push({ level, message });

  if (!doc) {
    push('warn', 'DOM parser unavailable; QA checks limited in this environment.');
    return results;
  }

  if (preset === 'launch' || preset === 'seo') {
    const title = doc.querySelector('title')?.textContent?.trim();
    const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim();
    if (!title) push('error', 'Missing page <title>.');
    else push('ok', 'Page title is present.');
    if (!desc) push('warn', 'Missing meta description.');
    else if (desc.length < 70) push('warn', 'Meta description is short (consider 70-160 chars).');
    else push('ok', 'Meta description looks good.');

    const missingAnchors = (sections || [])
      .filter((s) => s.visible && !['Header', 'Footer'].includes(s.type))
      .filter((s) => !doc.getElementById(String(s.anchor || s.type || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')));
    if (missingAnchors.length > 0) push('warn', 'Some visible sections may have missing/shifted anchors.');
    else push('ok', 'Section anchors look consistent.');
  }

  if (preset === 'launch' || preset === 'a11y') {
    const imgs = [...doc.querySelectorAll('img')];
    const missingAlt = imgs.filter((img) => !img.getAttribute('alt') || !img.getAttribute('alt')?.trim()).length;
    if (missingAlt > 0) push('warn', `${missingAlt} image(s) are missing alt text.`);
    else push('ok', 'All images have alt text.');

    const h1Count = doc.querySelectorAll('h1').length;
    if (h1Count === 0) push('error', 'No <h1> found.');
    else if (h1Count > 1) push('warn', 'Multiple <h1> tags found; prefer one primary heading.');
    else push('ok', 'Exactly one <h1> found.');

    const buttons = [...doc.querySelectorAll('button')];
    const emptyButtons = buttons.filter((b) => !b.textContent?.trim()).length;
    if (emptyButtons > 0) push('warn', `${emptyButtons} button(s) have no visible label.`);
    else push('ok', 'Buttons have visible labels.');
  }

  if (preset === 'seo') {
    if (!seoData?.ogTitle) push('warn', 'OG title is not set in SEO settings.');
    else push('ok', 'OG title is configured.');
    if (!seoData?.ogDescription) push('warn', 'OG description is not set in SEO settings.');
    else push('ok', 'OG description is configured.');
    if (!seoData?.ogImage) push('warn', 'OG image is not set.');
    else push('ok', 'OG image is configured.');
  }

  return results;
}
