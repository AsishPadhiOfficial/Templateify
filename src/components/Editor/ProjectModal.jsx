import { useMemo, useRef, useState } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload, X } from 'lucide-react';
import { downloadTextFile, loadAutosave, makeProjectId, readProjects, stripHistory, writeProjects } from '../../utils/projectStorage';

const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export default function ProjectModal({ isOpen, onClose, editorState, onLoadState }) {
  const [name, setName] = useState('');
  const importRef = useRef(null);

  const autosave = useMemo(() => {
    try {
      return loadAutosave();
    } catch {
      return null;
    }
  }, []);

  const projects = useMemo(() => readProjects().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)), []);

  if (!isOpen) return null;

  const handleSaveProject = () => {
    const title = name.trim() || editorState?.seoData?.title || 'Untitled Project';
    const now = Date.now();
    const list = readProjects();
    const id = makeProjectId();
    list.unshift({
      id,
      name: title,
      updatedAt: now,
      data: stripHistory(editorState)
    });
    writeProjects(list.slice(0, 25)); // keep last 25
    setName('');
  };

  const handleLoadProject = (p) => {
    if (!p?.data) return;
    onLoadState({
      ...stripHistory(p.data),
      history: [],
      historyIndex: -1
    });
    onClose();
  };

  const handleDeleteProject = (id) => {
    const next = readProjects().filter((p) => p.id !== id);
    writeProjects(next);
  };

  const handleExportJson = () => {
    const title = (editorState?.seoData?.title || 'project').toLowerCase().replace(/\s+/g, '-');
    downloadTextFile(`${title}.templateify.json`, JSON.stringify(stripHistory(editorState), null, 2));
  };

  const handleImportClick = () => importRef.current?.click();

  const handleImportFile = async (file) => {
    const text = await file.text();
    const data = safeJsonParse(text, null);
    if (!data || typeof data !== 'object') {
      alert('Invalid project JSON');
      return;
    }
    onLoadState({
      ...stripHistory(data),
      history: [],
      historyIndex: -1
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(20,20,19,0.55)',
        backdropFilter: 'blur(6px)',
        zIndex: 2600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: 'min(900px, 100%)',
          maxHeight: 'min(84vh, 760px)',
          overflow: 'hidden',
          background: 'var(--ivory)',
          border: '1px solid var(--border-cream)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: 16, borderBottom: '1px solid var(--border-cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 16, color: 'var(--near-black)' }}>Project</div>
            <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>Save, load, export, or import your work.</div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 8 }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, borderBottom: '1px solid var(--border-cream)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12, color: 'var(--stone-gray)', letterSpacing: 0.5, textTransform: 'uppercase' }}>Save</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name (optional)"
              style={{ border: '1px solid var(--border-warm)', borderRadius: 12, padding: '10px 12px', background: 'var(--ivory)', fontSize: 13 }}
            />
            <button className="btn btn-primary" onClick={handleSaveProject} style={{ justifyContent: 'center' }}>
              <Save size={16} /> Save snapshot
            </button>
            {autosave && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  onLoadState({ ...stripHistory(autosave), history: [], historyIndex: -1 });
                  onClose();
                }}
                style={{ justifyContent: 'center' }}
              >
                <FolderOpen size={16} /> Restore autosave
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12, color: 'var(--stone-gray)', letterSpacing: 0.5, textTransform: 'uppercase' }}>Transfer</div>
            <button className="btn btn-secondary" onClick={handleExportJson} style={{ justifyContent: 'center' }}>
              <Download size={16} /> Export project JSON
            </button>
            <button className="btn btn-secondary" onClick={handleImportClick} style={{ justifyContent: 'center' }}>
              <Upload size={16} /> Import project JSON
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <div style={{ padding: 16, overflowY: 'auto' }}>
          <div style={{ fontSize: 12, color: 'var(--stone-gray)', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>Saved projects</div>
          {projects.length === 0 ? (
            <div style={{ color: 'var(--olive-gray)', padding: 18, textAlign: 'center' }}>No saved projects yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {projects.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    background: 'var(--parchment)',
                    border: '1px solid var(--border-cream)',
                    borderRadius: 12
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--near-black)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--olive-gray)' }}>
                      {p.updatedAt ? new Date(p.updatedAt).toLocaleString() : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary" onClick={() => handleLoadProject(p)} style={{ padding: '8px 10px' }}>
                      <FolderOpen size={16} /> Load
                    </button>
                    <button className="btn btn-ghost" onClick={() => handleDeleteProject(p.id)} style={{ padding: '8px 10px', color: 'var(--coral)' }} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

