import { useEffect, useMemo, useRef, useState } from 'react';
import { generateHTML } from '../../utils/htmlGenerator';

export default function CenterCanvas({ editorState, setEditorState, device, isPreviewMode }) {
  const iframeRef = useRef(null);
  const [srcdoc, setSrcdoc] = useState('');
  const lastEditFromIframe = useRef(false);
  const prevSelectedSection = useRef(editorState?.selectedSection);
  const prevScrollNonce = useRef(editorState?.scrollNonce);
  const lastRenderSigRef = useRef('');
  const renderState = useMemo(
    () => ({
      templateId: editorState?.templateId,
      sections: editorState?.sections,
      globalStyles: editorState?.globalStyles,
      seoData: editorState?.seoData,
      customCode: editorState?.customCode
    }),
    [
      editorState?.templateId,
      editorState?.sections,
      editorState?.globalStyles,
      editorState?.seoData,
      editorState?.customCode
    ]
  );

  // Generate HTML when state changes
  useEffect(() => {
    if (!editorState) return;
    
    // If the state change came from typing inside the iframe, don't regenerate the HTML
    // because the iframe already shows the change and regenerating would lose focus.
    if (lastEditFromIframe.current) {
      lastEditFromIframe.current = false;
      return;
    }
    
    // Debounce HTML generation slightly for performance
    const nextSig = JSON.stringify({
      t: renderState.templateId,
      s: renderState.sections,
      g: renderState.globalStyles,
      seo: renderState.seoData,
      c: renderState.customCode,
      p: isPreviewMode
    });
    if (nextSig === lastRenderSigRef.current) return;

    const isCodeHeavyEdit = !!(
      renderState.customCode?.css ||
      renderState.customCode?.js ||
      renderState.customCode?.head ||
      renderState.customCode?.body
    );
    const debounceMs = isCodeHeavyEdit ? 240 : 110;

    const timeout = setTimeout(() => {
      const html = generateHTML(
        {
          ...editorState,
          templateId: renderState.templateId,
          sections: renderState.sections,
          globalStyles: renderState.globalStyles,
          seoData: renderState.seoData,
          customCode: renderState.customCode
        },
        isPreviewMode
      );
      lastRenderSigRef.current = nextSig;
      setSrcdoc(html);
    }, debounceMs);
    
    return () => clearTimeout(timeout);
  }, [editorState, renderState, isPreviewMode]);

  // Scroll iframe to the selected section when user clicks in the left panel
  useEffect(() => {
    if (!editorState?.selectedSection) return;
    if (isPreviewMode) return;
    // Scroll when selection changes OR when a "force scroll" signal is emitted.
    const selectionChanged = editorState.selectedSection !== prevSelectedSection.current;
    const nonceChanged = editorState.scrollNonce !== prevScrollNonce.current;
    if (!selectionChanged && !nonceChanged) return;
    prevSelectedSection.current = editorState.selectedSection;
    prevScrollNonce.current = editorState.scrollNonce;

    // Wait for iframe to be ready, then send scroll command
    const scrollTimeout = setTimeout(() => {
      try {
        const iframe = iframeRef.current;
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage({
            type: 'SCROLL_TO_SECTION',
            sectionId: editorState.selectedSection
          }, '*');
        }
      } catch {
        // iframe might not be ready yet, ignore
      }
    }, 300);

    return () => clearTimeout(scrollTimeout);
  }, [editorState?.selectedSection, editorState?.scrollNonce, isPreviewMode]);

  // Listen for messages from iframe
  useEffect(() => {
    if (isPreviewMode) return;
    
    const handleMessage = (event) => {
      if (!event.data || !event.data.type) return;
      
      const { type, sectionId, key, value } = event.data;
      
      if (type === 'SECTION_CLICKED' || type === 'ELEMENT_CLICKED') {
        prevSelectedSection.current = sectionId; // prevent scroll-back
        setEditorState(prev => ({
          ...prev,
          selectedSection: sectionId
        }));
      }
      
      if (type === 'TEXT_EDITED') {
        lastEditFromIframe.current = true;
        setEditorState(prev => {
          const newSections = prev.sections.map(s => {
            if (s.id === sectionId) {
              return { ...s, content: { ...s.content, [key]: value } };
            }
            return s;
          });
          return { ...prev, sections: newSections };
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setEditorState, isPreviewMode]);

  // Device width mapping
  const deviceWidth = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px'
  }[device] || '100%';

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: isPreviewMode ? 'center' : 'flex-start',
      overflow: 'auto',
      padding: isPreviewMode ? '0' : '20px'
    }}>
      <div style={{
        position: 'relative',
        width: deviceWidth,
        height: '100%',
        backgroundColor: 'white',
        boxShadow: 'var(--shadow-card)',
        borderRadius: isPreviewMode ? '0' : (device === 'desktop' ? '8px' : '32px'),
        border: (device !== 'desktop' && !isPreviewMode) ? '12px solid #1a1a1a' : 'none',
        overflow: 'hidden',
        transition: 'all 0.3s ease'
      }}>
        {!isPreviewMode && device !== 'desktop' && (
          <div
            style={{
              position: 'absolute',
              pointerEvents: 'none',
              inset: 0,
              borderRadius: device === 'tablet' ? '28px' : '34px',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
              outline: '1px dashed rgba(0,0,0,0.15)',
              outlineOffset: '-18px'
            }}
          />
        )}
        <iframe
          ref={iframeRef}
          srcDoc={srcdoc}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title="Template Preview"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        />
      </div>
    </div>
  );
}
