import { useState } from 'react';
import Gallery from './components/Gallery';
import Editor from './components/Editor/Editor';
import { defaultTemplates } from './utils/templates';

const createYourOwnTemplate = {
  id: '__custom__',
  name: 'Create Your Own Website',
  category: 'Business',
  description: 'Start from a clean foundation and build your own site section-by-section.',
  thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&q=80&w=1200',
  defaultStyles: {
    primaryColor: '#1f2937',
    secondaryColor: '#111827',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    headingFont: 'Inter',
    bodyFont: 'Inter',
    borderRadius: 10,
    sectionPadding: 80,
    maxWidth: '1200px',
    alignment: 'left'
  },
  defaultSections: [
    { id: 's1', type: 'Header', visible: true, content: { logo: 'MyBrand', link1: 'Services', link2: 'About', link3: 'Contact', cta: 'Get Started' } },
    { id: 's2', type: 'Hero', visible: true, content: { headline: 'Build your own website your way.', subtext: 'Start with this blank canvas and add, reorder, and customize every section.', cta1: 'Add Sections', cta2: 'See Demo', image: '' } },
    { id: 's3', type: 'CTA', visible: true, content: { headline: 'Ready to publish?', subtext: 'Customize content, styles, and code, then export.', buttonText: 'Contact Us' } },
    { id: 's4', type: 'Footer', visible: true, content: { logo: 'MyBrand', text: '© 2026 MyBrand. All rights reserved.' } }
  ]
};

function App() {
  const [currentScreen, setCurrentScreen] = useState('gallery'); // 'gallery', 'editor'
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const galleryTemplates = [createYourOwnTemplate, ...defaultTemplates];
  
  // Editor State
  const [editorState, setEditorState] = useState(null);

  const handleEditTemplate = (templateId) => {
    const template = galleryTemplates.find(t => t.id === templateId);
    if (!template) return;
    
    // Initialize editor state based on template
    setEditorState({
      templateId: template.id,
      sections: JSON.parse(JSON.stringify(template.defaultSections)), // deep copy
      globalStyles: { ...template.defaultStyles },
      seoData: {
        title: template.name,
        description: template.description,
        siteUrl: '',
        ogTitle: '',
        ogDescription: '',
        ogImage: '',
        twitterCard: 'summary_large_image'
      },
      customCode: {
        head: '',
        css: '',
        js: '',
        body: '',
        jsEnabled: true
      },
      selectedSection: template.defaultSections.length > 0 ? template.defaultSections[0].id : null,
      selectedElement: null,
      history: [],
      historyIndex: -1
    });
    
    setSelectedTemplateId(templateId);
    setCurrentScreen('editor');
  };

  const handleBackToGallery = () => {
    setCurrentScreen('gallery');
    setEditorState(null);
    setSelectedTemplateId(null);
  };

  return (
    <div className="app-container">
      {currentScreen === 'gallery' && (
        <Gallery 
          templates={galleryTemplates} 
          onEdit={handleEditTemplate} 
        />
      )}
      
      {currentScreen === 'editor' && editorState && (
        <Editor 
          editorState={editorState}
          setEditorState={setEditorState}
          onBack={handleBackToGallery}
          templateName={galleryTemplates.find(t => t.id === selectedTemplateId)?.name}
        />
      )}
    </div>
  );
}

export default App;
