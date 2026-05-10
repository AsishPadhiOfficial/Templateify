import { useEffect, useState } from 'react';
import LeftPanel from './LeftPanel';
import RightPanel from './RightPanel';
import CenterCanvas from './CenterCanvas';
import { Download, Monitor, Smartphone, Tablet, ArrowLeft, Undo2, Redo2, Eye, PanelsLeftBottom, SlidersHorizontal, FolderOpen } from 'lucide-react';
import { exportTemplate } from '../../utils/export';
import ProjectModal from './ProjectModal';
import { saveAutosave, stripHistory } from '../../utils/projectStorage';

export default function Editor({ editorState, setEditorState, onBack, templateName }) {
  const [device, setDevice] = useState('desktop'); // desktop, tablet, mobile
  const [isPreview, setIsPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showSections, setShowSections] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showProject, setShowProject] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  const [isPhoneUI, setIsPhoneUI] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 980 : false));

  useEffect(() => {
    const onResize = () => {
      const next = window.innerWidth < 980;
      setIsPhoneUI(next);
      if (!next) {
        setShowSections(false);
        setShowInspector(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Autosave (localStorage) – debounce to keep it fast
  useEffect(() => {
    if (!editorState) return;
    const t = setTimeout(() => {
      try {
        saveAutosave(editorState);
      } catch {
        // ignore
      }
    }, 700);
    return () => clearTimeout(t);
  }, [editorState]);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      await exportTemplate(editorState);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (e) {
      console.error(e);
      alert('Failed to export template');
    }
    setIsExporting(false);
  };

  const handleUndo = () => {
    setEditorState(prev => {
      if (prev.historyIndex <= 0) return prev;
      const newIndex = prev.historyIndex - 1;
      const snapshot = prev.history[newIndex];
      return {
        ...prev,
        sections: JSON.parse(JSON.stringify(snapshot.sections)),
        globalStyles: { ...snapshot.globalStyles },
        seoData: { ...snapshot.seoData },
        customCode: { ...snapshot.customCode },
        historyIndex: newIndex
      };
    });
  };

  const handleRedo = () => {
    setEditorState(prev => {
      if (prev.historyIndex >= prev.history.length - 1) return prev;
      const newIndex = prev.historyIndex + 1;
      const snapshot = prev.history[newIndex];
      return {
        ...prev,
        sections: JSON.parse(JSON.stringify(snapshot.sections)),
        globalStyles: { ...snapshot.globalStyles },
        seoData: { ...snapshot.seoData },
        customCode: { ...snapshot.customCode },
        historyIndex: newIndex
      };
    });
  };

  useEffect(() => {
    // Automatically push to history when sections or globalStyles change meaningfully
    // We use a small debounce to avoid capturing every keystroke
    if (!editorState) return;
    
    const timeoutId = setTimeout(() => {
      setEditorState(prev => {
        // Only save if there's a difference
        const currentSnapshot = {
          sections: prev.sections,
          globalStyles: prev.globalStyles,
          seoData: prev.seoData,
          customCode: prev.customCode
        };
        if (prev.history.length > 0 && prev.historyIndex >= 0) {
          const lastSnapshot = prev.history[prev.historyIndex];
          if (JSON.stringify(lastSnapshot) === JSON.stringify(currentSnapshot)) {
            return prev;
          }
        }
        
        // Push new history state
        const newHistory = prev.history.slice(0, prev.historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(currentSnapshot)));
        
        // Cap history at 50 states
        if (newHistory.length > 50) newHistory.shift();
        
        return {
          ...prev,
          history: newHistory,
          historyIndex: newHistory.length - 1
        };
      });
    }, 1000); // 1s debounce

    return () => clearTimeout(timeoutId);
  }, [editorState?.sections, editorState?.globalStyles, editorState?.seoData, editorState?.customCode, setEditorState]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'z') {
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (e.ctrlKey && e.key === 'y') {
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((v) => !v);
      } else if (e.key === '?') {
        e.preventDefault();
        setShowShortcuts((v) => !v);
      } else if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setShowShortcuts(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (isPreview) {
    return (
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(20,20,19,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--near-black)', color: 'white' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button onClick={() => setDevice('desktop')} style={{ color: device === 'desktop' ? 'white' : 'gray' }}><Monitor size={20}/></button>
            <button onClick={() => setDevice('tablet')} style={{ color: device === 'tablet' ? 'white' : 'gray' }}><Tablet size={20}/></button>
            <button onClick={() => setDevice('mobile')} style={{ color: device === 'mobile' ? 'white' : 'gray' }}><Smartphone size={20}/></button>
          </div>
          <button onClick={() => setIsPreview(false)} style={{ color: 'white' }}>Close Preview</button>
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
          <CenterCanvas editorState={editorState} device={device} isPreviewMode={true} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--dark-surface)' }}>
      {/* Top Toolbar */}
      <div style={{ height: '56px', backgroundColor: 'var(--ivory)', borderBottom: '1px solid var(--border-cream)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', zIndex: 10, gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="btn btn-ghost" onClick={onBack} style={{ padding: '4px 8px' }}>
            <ArrowLeft size={16} /> Templates
          </button>
          {!isPhoneUI && (
            <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--near-black)', fontWeight: 500 }}>
              {templateName} / Editor
            </span>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--parchment)', padding: '4px', borderRadius: '8px' }}>
          {isPhoneUI && (
            <>
              <button className="btn btn-ghost" onClick={() => { setShowSections(true); setShowInspector(false); }} style={{ padding: '8px' }}>
                <PanelsLeftBottom size={16} />
              </button>
              <button className="btn btn-ghost" onClick={() => { setShowInspector(true); setShowSections(false); }} style={{ padding: '8px' }}>
                <SlidersHorizontal size={16} />
              </button>
              <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border-warm)' }} />
            </>
          )}
          <button className="btn btn-ghost" onClick={() => setDevice('desktop')} style={{ padding: '8px', backgroundColor: device === 'desktop' ? 'var(--ivory)' : 'transparent', borderRadius: '4px', boxShadow: device === 'desktop' ? 'var(--shadow-whisper)' : 'none' }}><Monitor size={16}/></button>
          <button className="btn btn-ghost" onClick={() => setDevice('tablet')} style={{ padding: '8px', backgroundColor: device === 'tablet' ? 'var(--ivory)' : 'transparent', borderRadius: '4px', boxShadow: device === 'tablet' ? 'var(--shadow-whisper)' : 'none' }}><Tablet size={16}/></button>
          <button className="btn btn-ghost" onClick={() => setDevice('mobile')} style={{ padding: '8px', backgroundColor: device === 'mobile' ? 'var(--ivory)' : 'transparent', borderRadius: '4px', boxShadow: device === 'mobile' ? 'var(--shadow-whisper)' : 'none' }}><Smartphone size={16}/></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-ghost" onClick={() => setShowProject(true)} style={{ padding: '8px' }} title="Project (Save/Load)">
            <FolderOpen size={16} /> {!isPhoneUI && 'Project'}
          </button>
          <button className="btn btn-ghost" style={{ padding: '8px', opacity: editorState?.historyIndex > 0 ? 1 : 0.5 }} onClick={handleUndo}><Undo2 size={16}/></button>
          <button className="btn btn-ghost" style={{ padding: '8px', opacity: editorState?.historyIndex < editorState?.history.length - 1 ? 1 : 0.5 }} onClick={handleRedo}><Redo2 size={16}/></button>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-warm)' }} />
          <button className="btn btn-ghost" onClick={() => setIsPreview(true)}><Eye size={16} /> Preview</button>
          <button className="btn btn-ghost" onClick={() => setShowShortcuts(true)} title="Shortcuts (?)">?</button>
          <button className="btn btn-primary" onClick={handleDownload} disabled={isExporting}>
            {isExporting ? 'Exporting...' : exportSuccess ? '✓ Downloaded!' : <><Download size={16} /> Download Code</>}
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel */}
        {!isPhoneUI && (
          <div style={{ width: '240px', backgroundColor: 'var(--ivory)', borderRight: '1px solid var(--border-cream)', display: 'flex', flexDirection: 'column' }}>
            <LeftPanel editorState={editorState} setEditorState={setEditorState} />
          </div>
        )}

        {/* Center Canvas */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: isPhoneUI ? '12px' : '24px', overflow: 'hidden' }}>
          <CenterCanvas editorState={editorState} setEditorState={setEditorState} device={device} />
        </div>

        {/* Right Panel */}
        {!isPhoneUI && (
          <div style={{ width: '320px', backgroundColor: 'var(--ivory)', borderLeft: '1px solid var(--border-cream)', display: 'flex', flexDirection: 'column' }}>
            <RightPanel editorState={editorState} setEditorState={setEditorState} device={device} />
          </div>
        )}
      </div>

      {/* Mobile drawers */}
      {isPhoneUI && (showSections || showInspector) && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,20,19,0.55)', backdropFilter: 'blur(6px)', zIndex: 2200 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowSections(false);
              setShowInspector(false);
            }
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 56,
              bottom: 0,
              left: showSections ? 0 : 'auto',
              right: showInspector ? 0 : 'auto',
              width: 'min(92vw, 360px)',
              background: 'var(--ivory)',
              borderLeft: showInspector ? '1px solid var(--border-cream)' : 'none',
              borderRight: showSections ? '1px solid var(--border-cream)' : 'none',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ padding: 12, borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{showSections ? 'Sections' : 'Inspector'}</div>
              <button className="btn btn-ghost" onClick={() => { setShowSections(false); setShowInspector(false); }} style={{ padding: 8 }}>
                Close
              </button>
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {showSections ? (
                <LeftPanel editorState={editorState} setEditorState={setEditorState} />
              ) : (
                <RightPanel editorState={editorState} setEditorState={setEditorState} device={device} />
              )}
            </div>
          </div>
        </div>
      )}

      <ProjectModal
        isOpen={showProject}
        onClose={() => setShowProject(false)}
        editorState={editorState}
        onLoadState={(next) => {
          setEditorState({
            ...stripHistory(next),
            history: [],
            historyIndex: -1
          });
        }}
      />

      {showShortcuts && (
        <SimpleModal title="Keyboard Shortcuts" onClose={() => setShowShortcuts(false)}>
          <ShortcutLine k="Ctrl/Cmd + Z" d="Undo" />
          <ShortcutLine k="Ctrl/Cmd + Shift + Z / Ctrl+Y" d="Redo" />
          <ShortcutLine k="Ctrl/Cmd + K" d="Open command palette" />
          <ShortcutLine k="?" d="Open shortcuts help" />
          <ShortcutLine k="Esc" d="Close overlays/modals" />
        </SimpleModal>
      )}

      {showCommandPalette && (
        <SimpleModal title="Command Palette" onClose={() => setShowCommandPalette(false)}>
          <PaletteButton onClick={() => { setDevice('desktop'); setShowCommandPalette(false); }}>Switch device: Desktop</PaletteButton>
          <PaletteButton onClick={() => { setDevice('tablet'); setShowCommandPalette(false); }}>Switch device: Tablet</PaletteButton>
          <PaletteButton onClick={() => { setDevice('mobile'); setShowCommandPalette(false); }}>Switch device: Mobile</PaletteButton>
          <PaletteButton onClick={() => { setIsPreview(true); setShowCommandPalette(false); }}>Open Preview</PaletteButton>
          <PaletteButton onClick={() => { setShowProject(true); setShowCommandPalette(false); }}>Open Project Manager</PaletteButton>
          {isPhoneUI && (
            <>
              <PaletteButton onClick={() => { setShowSections(true); setShowInspector(false); setShowCommandPalette(false); }}>Open Sections Drawer</PaletteButton>
              <PaletteButton onClick={() => { setShowInspector(true); setShowSections(false); setShowCommandPalette(false); }}>Open Inspector Drawer</PaletteButton>
            </>
          )}
        </SimpleModal>
      )}
    </div>
  );
}

function SimpleModal({ title, onClose, children }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(20,20,19,0.55)', backdropFilter: 'blur(6px)', zIndex: 2800, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ width: 'min(520px, 100%)', background: 'var(--ivory)', border: '1px solid var(--border-cream)', borderRadius: 14, boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
        <div style={{ padding: 12, borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 600 }}>{title}</div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '6px 8px' }}>Close</button>
        </div>
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
      </div>
    </div>
  );
}

function ShortcutLine({ k, d }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-cream)', borderRadius: 10, padding: '8px 10px', background: 'var(--parchment)' }}>
      <span style={{ color: 'var(--olive-gray)', fontSize: 12 }}>{k}</span>
      <span style={{ color: 'var(--near-black)', fontSize: 13 }}>{d}</span>
    </div>
  );
}

function PaletteButton({ onClick, children }) {
  return (
    <button className="btn btn-secondary" onClick={onClick} style={{ justifyContent: 'flex-start' }}>
      {children}
    </button>
  );
}
