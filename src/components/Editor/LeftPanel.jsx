import { useState } from 'react';
import { GripVertical, Eye, EyeOff, Plus, Trash2, Copy, ArrowUp, ArrowDown } from 'lucide-react';
import SectionLibraryModal from './SectionLibraryModal';

export default function LeftPanel({ editorState, setEditorState }) {
  const [draggedItemIdx, setDraggedItemIdx] = useState(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  const handleSelectSection = (id) => {
    // Even if the same section is clicked again, we want to re-scroll the canvas.
    setEditorState(prev => ({ ...prev, selectedSection: id, scrollNonce: Date.now() }));
  };

  const handleToggleVisibility = (id, e) => {
    e.stopPropagation();
    setEditorState(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === id ? { ...s, visible: !s.visible } : s)
    }));
  };

  const handleDeleteSection = (id, e) => {
    e.stopPropagation();
    setEditorState(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== id),
      selectedSection: prev.selectedSection === id ? null : prev.selectedSection
    }));
  };

  const handleDuplicateSection = (id, e) => {
    e.stopPropagation();
    setEditorState(prev => {
      const idx = prev.sections.findIndex(s => s.id === id);
      if (idx < 0) return prev;
      const original = prev.sections[idx];
      const cloned = {
        ...JSON.parse(JSON.stringify(original)),
        id: 's' + Date.now() + Math.floor(Math.random() * 1000),
      };
      const next = [...prev.sections];
      next.splice(idx + 1, 0, cloned);
      return { ...prev, sections: next, selectedSection: cloned.id, scrollNonce: Date.now() };
    });
  };

  const moveSection = (id, direction, e) => {
    e.stopPropagation();
    setEditorState(prev => {
      const idx = prev.sections.findIndex(s => s.id === id);
      if (idx < 0) return prev;
      const target = idx + direction;
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, sections: next, scrollNonce: Date.now() };
    });
  };

  const handleDragStart = (e, index) => {
    setDraggedItemIdx(index);
    e.dataTransfer.effectAllowed = 'move';
    // Small delay to allow the drag image to be generated before styling the original element
    setTimeout(() => {
      e.target.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnter = (e, index) => {
    e.preventDefault();
    if (draggedItemIdx === null || draggedItemIdx === index) return;
    
    setEditorState(prev => {
      const newSections = [...prev.sections];
      const draggedItem = newSections[draggedItemIdx];
      newSections.splice(draggedItemIdx, 1);
      newSections.splice(index, 0, draggedItem);
      return { ...prev, sections: newSections };
    });
    
    setDraggedItemIdx(index);
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedItemIdx(null);
  };

  const handleAddSection = (newSection) => {
    setEditorState(prev => ({
      ...prev,
      sections: [...prev.sections, newSection],
      selectedSection: newSection.id,
      scrollNonce: Date.now()
    }));
  };

  return (
    <>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-cream)' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '14px', color: 'var(--near-black)', margin: 0 }}>Sections</h3>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {editorState.sections.map((section, index) => {
          const isActive = editorState.selectedSection === section.id;
          return (
            <div 
              key={section.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnter={(e) => handleDragEnter(e, index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => handleSelectSection(section.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px',
                marginBottom: '4px',
                borderRadius: '8px',
                backgroundColor: isActive ? 'var(--ivory)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--terracotta)' : '3px solid transparent',
                cursor: 'pointer',
                opacity: section.visible ? 1 : 0.5,
                transition: 'background-color 0.2s ease, border-left 0.2s ease',
              }}
            >
              <div style={{ color: 'var(--border-warm)', cursor: 'grab', marginRight: '8px' }}>
                <GripVertical size={16} />
              </div>
              <div style={{ flex: 1, fontSize: '14px', fontWeight: isActive ? 500 : 400 }}>
                {section.label?.trim() ? section.label : section.type}
                {section.label?.trim() && (
                  <div style={{ fontSize: '12px', color: 'var(--olive-gray)', fontWeight: 400 }}>
                    {section.type}
                  </div>
                )}
              </div>
              {isActive && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginRight: 4 }}>
                  <button
                    onClick={(e) => moveSection(section.id, -1, e)}
                    style={{ color: 'var(--olive-gray)', padding: '4px' }}
                    title="Move Up"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    onClick={(e) => moveSection(section.id, 1, e)}
                    style={{ color: 'var(--olive-gray)', padding: '4px' }}
                    title="Move Down"
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    onClick={(e) => handleDuplicateSection(section.id, e)}
                    style={{ color: 'var(--olive-gray)', padding: '4px' }}
                    title="Duplicate"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              )}
              <button 
                onClick={(e) => handleToggleVisibility(section.id, e)}
                style={{ color: 'var(--olive-gray)', padding: '4px' }}
                title="Toggle Visibility"
              >
                {section.visible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <button 
                onClick={(e) => handleDeleteSection(section.id, e)}
                style={{ color: 'var(--coral)', padding: '4px', marginLeft: '4px', display: isActive ? 'block' : 'none' }}
                title="Delete Section"
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border-cream)' }}>
        <button
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => setIsLibraryOpen(true)}
        >
          <Plus size={16} /> Add Section
        </button>
      </div>
      <SectionLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onAddSection={handleAddSection}
      />
    </>
  );
}
