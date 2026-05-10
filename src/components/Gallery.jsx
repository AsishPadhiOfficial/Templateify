import { useState } from 'react';
import CenterCanvas from './Editor/CenterCanvas';

export default function Gallery({ templates, onEdit }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModal, setActiveModal] = useState(null); // { type: 'preview', templateId: '...' } or { type: 'showcase' } etc.

  const categories = ['All', 'Business', 'Portfolio', 'Blog', 'E-Commerce', 'Landing Page', 'Restaurant', 'Agency', 'Event', 'Resume'];

  const filteredTemplates = templates.filter(t => {
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderModal = () => {
    if (!activeModal) return null;

    if (activeModal.type === 'preview') {
      const template = templates.find(t => t.id === activeModal.templateId);
      const fakeEditorState = {
        sections: template.defaultSections,
        globalStyles: template.defaultStyles,
        seoData: { title: template.name }
      };
      
      return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(20,20,19,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--near-black)', color: 'white' }}>
            <span style={{ fontSize: '18px', fontFamily: 'var(--font-serif)' }}>Previewing: {template.name}</span>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button className="btn btn-primary" onClick={() => onEdit(template.id)} style={{ padding: '4px 16px' }}>Edit This Template</button>
              <button onClick={() => setActiveModal(null)} style={{ color: 'white' }}>Close</button>
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <CenterCanvas editorState={fakeEditorState} device="desktop" isPreviewMode={true} />
          </div>
        </div>
      );
    }

    // Generic text modal for Docs, Pricing, Showcase
    let title, content;
    if (activeModal.type === 'pricing') {
      title = 'Simple Pricing';
      content = 'Templateify is completely free and open-source during the beta period. Export as many sites as you want!';
    } else if (activeModal.type === 'docs') {
      title = 'Documentation';
      content = 'To use Templateify, select a template, use the Right Panel to change colors and typography, edit text by clicking directly on the canvas, and then click Download Code to get a production-ready ZIP file.';
    } else if (activeModal.type === 'showcase') {
      title = 'Community Showcase';
      content = 'The showcase is currently being curated. Check back next week to see beautiful websites built by the Templateify community.';
    }

    return (
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(20,20,19,0.5)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="animate-fade" style={{ backgroundColor: 'var(--ivory)', padding: '40px', borderRadius: '16px', maxWidth: '500px', width: '90%', boxShadow: 'var(--shadow-card)' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px', fontFamily: 'var(--font-serif)' }}>{title}</h2>
          <p style={{ fontSize: '16px', color: 'var(--olive-gray)', lineHeight: 1.6, marginBottom: '24px' }}>{content}</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={() => setActiveModal(null)}>Got it</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="gallery-container" style={{ minHeight: '100vh', paddingBottom: '64px' }}>
      {renderModal()}
      {/* Navbar */}
      <nav className="gallery-nav" style={{
        position: 'sticky', top: 0, zIndex: 100, backgroundColor: 'rgba(245, 244, 237, 0.9)',
        backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--border-cream)',
        padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div className="gallery-brand" style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', color: 'var(--near-black)' }}>Templateify</div>
        <div className="gallery-links" style={{ display: 'flex', gap: '24px', fontSize: '16px', color: 'var(--olive-gray)' }}>
          <span style={{ cursor: 'pointer' }} onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>Templates</span>
          <span style={{ cursor: 'pointer' }} onClick={() => setActiveModal({type: 'pricing'})}>Pricing</span>
          <span style={{ cursor: 'pointer' }} onClick={() => setActiveModal({type: 'docs'})}>Docs</span>
        </div>
        <button className="btn btn-primary gallery-cta" onClick={() => window.scrollTo({top: document.getElementById('templates-grid').offsetTop, behavior: 'smooth'})}>Get Started</button>
      </nav>

      <header style={{ textAlign: 'center', padding: '80px 20px 60px' }}>
        <h1 style={{ fontSize: '52px', lineHeight: 1.2, marginBottom: '24px', maxWidth: '800px', margin: '0 auto 24px' }}>
          Build Beautiful Websites. Zero Code.
        </h1>
        <p style={{ fontSize: '20px', color: 'var(--olive-gray)', lineHeight: 1.6, marginBottom: '40px' }}>
          Choose a premium template, customize everything in your browser, and export production-ready code.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '16px' }} onClick={() => window.scrollTo({top: document.getElementById('templates-grid').offsetTop, behavior: 'smooth'})}>Start Building</button>
          <button className="btn btn-secondary" style={{ padding: '12px 24px', fontSize: '16px' }} onClick={() => setActiveModal({type: 'showcase'})}>View Showcase</button>
        </div>
      </header>

      {/* Filters */}
      <div style={{ maxWidth: '1200px', margin: '0 auto 40px', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <input 
          type="text" 
          placeholder="Search templates..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--border-warm)',
            width: '100%', maxWidth: '400px', fontSize: '16px', backgroundColor: 'var(--ivory)',
            margin: '0 auto'
          }}
        />
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: '24px',
                backgroundColor: activeCategory === cat ? 'var(--terracotta)' : 'var(--warm-sand)',
                color: activeCategory === cat ? 'var(--ivory)' : 'var(--charcoal-warm)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 500,
                transition: 'all 0.2s ease'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div id="templates-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '32px',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px'
      }}>
        {filteredTemplates.map(template => (
          <div 
            key={template.id}
            className="animate-fade"
            style={{
              backgroundColor: 'var(--ivory)',
              border: '1px solid var(--border-cream)',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-whisper)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0px 8px 24px rgba(0,0,0,0.08), 0px 0px 0px 2px var(--ring-warm)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-whisper)';
            }}
          >
            <div style={{
              width: '100%',
              aspectRatio: '16/10',
              backgroundImage: `url(${template.thumbnail})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderBottom: '1px solid var(--border-cream)'
            }} />
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{template.name}</h3>
                  <span style={{
                    backgroundColor: 'var(--warm-sand)',
                    color: 'var(--olive-gray)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase'
                  }}>
                    {template.category}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setActiveModal({type: 'preview', templateId: template.id})}>Preview</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onEdit(template.id)}>Edit Template</button>
              </div>
            </div>
          </div>
        ))}
        {filteredTemplates.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 0', color: 'var(--olive-gray)' }}>
            No templates found.
          </div>
        )}
      </div>
    </div>
  );
}
