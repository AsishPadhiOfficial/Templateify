export const generateHTML = (editorState, isExport = false) => {
  const { sections, globalStyles, seoData, customCode } = editorState;
  const safeCustom = customCode || {};
  const customFullHtml = safeCustom.fullHtml || '';
  if (customFullHtml.trim()) return customFullHtml;
  const customHead = safeCustom.head || '';
  const customCss = safeCustom.css || '';
  const customJs = safeCustom.js || '';
  const customBody = safeCustom.body || '';
  const isCustomJsEnabled = safeCustom.jsEnabled !== false;

  const slugify = (value) =>
    String(value || '')
      .toLowerCase()
      .trim()
      .replace(/['"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const getSectionAnchor = (section) => {
    if (section?.anchor) return slugify(section.anchor);
    // fallback: type-based default for consistent anchors across templates
    const type = String(section?.type || '').toLowerCase();
    const defaults = {
      header: 'header',
      hero: 'hero',
      features: 'features',
      about: 'about',
      gallery: 'gallery',
      pricing: 'pricing',
      testimonials: 'testimonials',
      faq: 'faq',
      stats: 'stats',
      team: 'team',
      blog: 'blog',
      contact: 'contact',
      cta: 'cta',
      footer: 'footer'
    };
    return defaults[type] || slugify(section?.type) || slugify(section?.id) || 'section';
  };

  const templateId = editorState?.templateId || '';
  const layoutPackByTemplate = {
    meridian: 'fintech',
    launchpad: 'saas',
    studio: 'agency',
    canvas: 'portfolio',
    folio: 'portfolio',
    'resume-builder': 'resume'
  };
  const layoutPack = layoutPackByTemplate[templateId] || 'default';

  const sectionsWithAnchors = sections.map((s) => ({
    ...s,
    computedAnchor: getSectionAnchor(s)
  }));

  const visibleSections = sectionsWithAnchors.filter((s) => s.visible);
  const navTargets = visibleSections.filter((s) =>
    [
      'Hero',
      'Features',
      'About',
      'Gallery',
      'Stats',
      'Team',
      'Blog',
      'FAQ',
      'Testimonials',
      'Pricing',
      'Contact',
      'CTA'
    ].includes(s.type)
  );

  const headerSection = visibleSections.find((s) => s.type === 'Header');
  const headerNav = headerSection
    ? [
        { label: headerSection?.content?.link1 || 'Section', href: `#${navTargets[0]?.computedAnchor || 'features'}` },
        { label: headerSection?.content?.link2 || 'Section', href: `#${navTargets[1]?.computedAnchor || 'about'}` },
        { label: headerSection?.content?.link3 || 'Section', href: `#${navTargets[2]?.computedAnchor || 'pricing'}` }
      ]
    : [];
  const headerCtaHref = navTargets.find((s) => s.type === 'Contact')?.computedAnchor
    ? `#${navTargets.find((s) => s.type === 'Contact')?.computedAnchor}`
    : `#${navTargets[2]?.computedAnchor || 'pricing'}`;
  
  // Base CSS custom properties injected in <head>
  const cssVars = `
    :root {
      --primary-color: ${globalStyles.primaryColor};
      --secondary-color: ${globalStyles.secondaryColor};
      --bg-color: ${globalStyles.backgroundColor};
      --text-color: ${globalStyles.textColor};
      --heading-font: '${globalStyles.headingFont}', serif;
      --body-font: '${globalStyles.bodyFont}', sans-serif;
      --radius: ${globalStyles.borderRadius}px;
      --section-padding: ${globalStyles.sectionPadding}px;
      --max-width: ${globalStyles.maxWidth || '1200px'};
      --alignment: ${globalStyles.alignment || 'left'};
      --body-size: ${globalStyles.bodySize || 16}px;
      --line-height: ${globalStyles.lineHeight || 1.6};
      --heading-scale: ${globalStyles.headingScale || 1.0};
      --mobile-type-scale: ${globalStyles.mobileTypeScale || 0.92};
    }
  `;

  // Base CSS for the template
  const baseCSS = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body { 
      font-family: var(--body-font); 
      background-color: var(--bg-color); 
      color: var(--text-color); 
      font-size: var(--body-size);
      line-height: var(--line-height);
      -webkit-font-smoothing: antialiased;
    }
    h1, h2, h3, h4, h5, h6 { 
      font-family: var(--heading-font); 
      font-weight: 600; 
      line-height: 1.2; 
      color: var(--text-color);
    }
    h1 { font-size: calc(3rem * var(--heading-scale)); }
    h2 { font-size: calc(2.25rem * var(--heading-scale)); }
    h3 { font-size: calc(1.5rem * var(--heading-scale)); }
    a { text-decoration: none; color: inherit; }
    img { max-width: 100%; height: auto; display: block; }
    .section { padding: calc(var(--section-padding) * var(--pad-scale, 1)) 20px; }
    .container { max-width: var(--max-width); text-align: var(--alignment); margin: 0 auto; width: 100%; }
    .btn { 
      display: inline-block; 
      padding: 12px 24px; 
      border-radius: var(--radius); 
      font-weight: 500; 
      cursor: pointer; 
      text-align: center;
      transition: opacity 0.2s ease;
      border: none;
      font-family: inherit;
      font-size: inherit;
    }
    .btn:hover { opacity: 0.9; }
    .btn-primary { background-color: var(--primary-color); color: var(--bg-color); }
    .btn-secondary { background-color: var(--secondary-color); color: var(--bg-color); }

    /* Mobile-first responsive defaults */
    header .container { gap: 16px; }
    nav { flex-wrap: wrap; }

    @media (max-width: 768px) {
      .section { padding: max(48px, calc(var(--section-padding) * 0.7 * var(--mobile-pad-scale, 1))) 16px; }
      .container { padding-inline: 0; }

      /* Header: prevent squished nav on tablets/phones */
      header { position: sticky; top: 0; }
      header .container { flex-wrap: wrap; align-items: center; }
      header nav { width: 100%; justify-content: flex-start; gap: 16px; overflow-x: auto; padding-bottom: 4px; }
      header nav a { white-space: nowrap; }

      /* Hero: scale down typography and allow CTAs to wrap */
      #hero h1 { font-size: 2.25rem !important; max-width: 100% !important; }
      #hero p { font-size: 1.05rem !important; max-width: 42ch !important; }
      #hero div[style*="display: flex"] { flex-wrap: wrap; }
      #hero .btn { width: 100%; max-width: 360px; }

      /* About: stack columns */
      #about .container { flex-direction: column; align-items: flex-start !important; }

      /* Cards/grids: collapse to 1 column */
      [style*="grid-template-columns"] { grid-template-columns: 1fr !important; }

      /* Pricing: reduce oversized featured card scale */
      #pricing [style*="transform: scale"] { transform: none !important; }
    }

    @media (max-width: 420px) {
      #hero { min-height: 70vh !important; }
      #hero h1 { font-size: 2rem !important; }
      h2 { font-size: 1.75rem !important; }
      .btn { padding: 12px 16px; }
    }

    @media (max-width: 768px) {
      body { font-size: calc(var(--body-size) * var(--mobile-type-scale)); }
      h1 { font-size: calc(2.25rem * var(--heading-scale)); }
      h2 { font-size: calc(1.9rem * var(--heading-scale)); }
      h3 { font-size: calc(1.25rem * var(--heading-scale)); }
    }

    @media print {
      body { background: white !important; }
      header, footer, nav, .btn { display: none !important; }
      #resumedocument, #resume-document, [id*="resume"] { padding: 0 !important; }
      .section { page-break-inside: avoid; }
    }

    /* Template variants (lightweight personality layer) */
    ${(() => {
      const id = editorState.templateId;
      if (id === 'canvas') {
        return `
          header { border-bottom: 2px solid rgba(0,0,0,0.12) !important; }
          #hero { text-align: left !important; }
          #hero h1 { letter-spacing: -0.02em; }
          .btn { border-radius: 999px; }
        `;
      }
      if (id === 'saveur') {
        return `
          body { background: radial-gradient(1200px 600px at 10% 0%, rgba(212,168,83,0.12), transparent 60%), var(--bg-color); }
          header { border-bottom-color: rgba(255,255,255,0.14) !important; }
          header nav a { opacity: 0.85; }
          .btn-primary { box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
        `;
      }
      if (id === 'chronicle') {
        return `
          body { line-height: 1.75; }
          h1, h2, h3 { letter-spacing: 0.01em; }
          #hero { min-height: 70vh; }
          .container { max-width: min(var(--max-width), 920px); }
        `;
      }
      if (id === 'studio') {
        return `
          body { background-image: linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px); background-size: 32px 32px; }
          header { border-bottom-width: 2px !important; }
          .btn { border-radius: 0; }
        `;
      }
      if (id === 'summit') {
        return `
          #hero { background: linear-gradient(135deg, rgba(0,56,255,0.10), transparent 55%); }
          .btn-primary { box-shadow: 0 10px 30px rgba(0,56,255,0.25); }
        `;
      }
      if (id === 'shopfront') {
        return `
          header { border-bottom-color: rgba(0,0,0,0.08) !important; }
          .btn-primary { border-radius: 999px; }
        `;
      }
      if (id === 'launchpad') {
        return `
          #hero { background: linear-gradient(135deg, rgba(124,58,237,0.10), transparent 55%); }
          .btn-primary { box-shadow: 0 10px 30px rgba(124,58,237,0.25); }
        `;
      }
      if (id === 'resume-builder') {
        return `
          .container { max-width: min(var(--max-width), 920px); }
          header nav { font-size: 14px; }
          #hero h1 { font-size: 3rem; }
        `;
      }
      if (layoutPack === 'fintech') {
        return `
          #hero .hero-shell { border: 1px solid rgba(0,0,0,0.08); border-radius: calc(var(--radius) + 10px); background: linear-gradient(180deg, rgba(0,0,0,0.02), transparent); padding: clamp(24px, 4vw, 52px); }
          .kpi-row { display: grid; gap: 14px; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 22px; }
          .kpi-card { padding: 14px; border-radius: 12px; border: 1px solid rgba(0,0,0,0.08); background: var(--bg-color); }
          @media (max-width: 768px) { .kpi-row { grid-template-columns: 1fr; } }
        `;
      }
      if (layoutPack === 'saas') {
        return `
          .saas-badge { display: inline-block; font-size: 12px; letter-spacing: .04em; text-transform: uppercase; padding: 6px 10px; border-radius: 999px; border: 1px solid rgba(124,58,237,0.25); background: rgba(124,58,237,0.08); margin-bottom: 14px; }
          .saas-feature { border: 1px solid rgba(30,27,75,0.1); background: linear-gradient(180deg, rgba(124,58,237,0.04), transparent); }
        `;
      }
      if (layoutPack === 'agency') {
        return `
          .agency-kicker { font-size: 12px; text-transform: uppercase; letter-spacing: .12em; opacity: .65; margin-bottom: 10px; }
          .agency-work { border: 2px solid rgba(0,0,0,0.16); box-shadow: 8px 8px 0 rgba(0,0,0,0.08); }
        `;
      }
      if (layoutPack === 'portfolio') {
        return `
          .portfolio-chip { display: inline-block; padding: 8px 12px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.14); font-size: 13px; margin: 0 8px 8px 0; }
          .portfolio-image { filter: saturate(1.05) contrast(1.02); transition: transform .25s ease; }
          .portfolio-image:hover { transform: translateY(-3px); }
        `;
      }
      return '';
    })()}
    
    /* Interactive Editor Styles */
    ${!isExport ? `
      [data-editable="true"]:hover {
        outline: 2px solid #3898ec;
        outline-offset: 4px;
        cursor: text;
      }
      [data-section-id]:hover {
        outline: 1px dashed #c96442;
      }
      [data-section-id].section-highlight {
        outline: 2px solid #c96442 !important;
        outline-offset: -2px;
      }
    ` : ''}
  `;

  // Generate HTML for each visible section
  const sectionsHTML = visibleSections.map(section => {
    const { id, type, content, computedAnchor } = section;
    const editable = isExport ? '' : 'data-editable="true"';
    const sectionAttr = isExport ? '' : `data-section-id="${id}"`;
    const c = content; // shortcut
    const mobilePadScale = typeof section.mobilePadScale === 'number' ? section.mobilePadScale : 1;
    const sectionVarStyle = `style="--pad-scale: 1; --mobile-pad-scale: ${mobilePadScale};"`;
    const nl2br = (v) => String(v || '').replace(/\n/g, '<br/>');
    
    switch (type) {
      case 'Header':
        return `
          <header ${sectionAttr} id="${computedAnchor}" style="padding: 20px; border-bottom: 1px solid rgba(0,0,0,0.1); position: sticky; top: 0; background: var(--bg-color); z-index: 100;">
            <div class="container" style="display: flex; justify-content: space-between; align-items: center;">
              <h2 ${editable} data-key="logo" style="margin: 0;">${c.logo}</h2>
              <nav style="display: flex; gap: 24px; font-weight: 500;">
                <a href="${headerNav[0]?.href || '#features'}" ${editable} data-key="link1">${c.link1}</a>
                <a href="${headerNav[1]?.href || '#about'}" ${editable} data-key="link2">${c.link2}</a>
                <a href="${headerNav[2]?.href || '#pricing'}" ${editable} data-key="link3">${c.link3}</a>
              </nav>
              <a href="${headerCtaHref}" class="btn btn-primary" ${editable} data-key="cta">${c.cta}</a>
            </div>
          </header>
        `;
      case 'Hero':
        if (layoutPack === 'fintech') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="position: relative; overflow: hidden;">
              <div class="container hero-shell" style="position: relative; z-index: 2;">
                <p class="agency-kicker" style="margin-bottom: 10px; opacity: 0.72;">FINTECH GRADE PLATFORM</p>
                <h1 ${editable} data-key="headline" style="font-size: 3.4rem; margin-bottom: 18px; max-width: 16ch;">${c.headline}</h1>
                <p ${editable} data-key="subtext" style="font-size: 1.1rem; margin-bottom: 24px; max-width: 56ch; opacity: 0.85;">${c.subtext}</p>
                <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                  <a href="${headerNav[2]?.href || '#pricing'}" class="btn btn-primary" ${editable} data-key="cta1">${c.cta1}</a>
                  <a href="${headerNav[0]?.href || '#features'}" class="btn btn-secondary" ${editable} data-key="cta2">${c.cta2}</a>
                </div>
                <div class="kpi-row">
                  <div class="kpi-card"><div style="font-weight:700; font-size:1.25rem;">99.99%</div><div style="opacity:.72; font-size:13px;">Service Uptime</div></div>
                  <div class="kpi-card"><div style="font-weight:700; font-size:1.25rem;">2.1s</div><div style="opacity:.72; font-size:13px;">Avg Settlement</div></div>
                  <div class="kpi-card"><div style="font-weight:700; font-size:1.25rem;">$4.2B+</div><div style="opacity:.72; font-size:13px;">Transactions</div></div>
                </div>
              </div>
            </section>
          `;
        }
        if (layoutPack === 'saas') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="text-align: center; min-height: 78vh; display: flex; align-items: center;">
              <div class="container">
                <span class="saas-badge">Built for modern teams</span>
                <h1 ${editable} data-key="headline" style="font-size: 3.8rem; margin-bottom: 20px; letter-spacing: -0.02em;">${c.headline}</h1>
                <p ${editable} data-key="subtext" style="max-width: 62ch; margin: 0 auto 34px; opacity: 0.82;">${c.subtext}</p>
                <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
                  <a href="${headerNav[2]?.href || '#pricing'}" class="btn btn-primary" ${editable} data-key="cta1">${c.cta1}</a>
                  <a href="${headerNav[0]?.href || '#features'}" class="btn btn-secondary" ${editable} data-key="cta2">${c.cta2}</a>
                </div>
              </div>
            </section>
          `;
        }
        if (layoutPack === 'agency') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="min-height: 76vh; display:flex; align-items:center;">
              <div class="container">
                <div class="agency-kicker">Creative Direction + Product Design</div>
                <h1 ${editable} data-key="headline" style="font-size: 4rem; max-width: 12ch; margin-bottom: 18px;">${c.headline}</h1>
                <p ${editable} data-key="subtext" style="max-width: 52ch; opacity: .82; margin-bottom: 24px;">${c.subtext}</p>
                <div style="display:flex; gap:12px; flex-wrap:wrap;">
                  <a href="${headerNav[2]?.href || '#pricing'}" class="btn btn-primary" ${editable} data-key="cta1">${c.cta1}</a>
                  <a href="${headerNav[0]?.href || '#features'}" class="btn btn-secondary" ${editable} data-key="cta2">${c.cta2}</a>
                </div>
              </div>
            </section>
          `;
        }
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="text-align: center; position: relative; overflow: hidden; min-height: 80vh; display: flex; align-items: center;">
            <div class="container" style="position: relative; z-index: 2;">
              <h1 ${editable} data-key="headline" style="font-size: 4rem; margin-bottom: 24px; max-width: 800px; margin-inline: auto;">${c.headline}</h1>
              <p ${editable} data-key="subtext" style="font-size: 1.25rem; margin-bottom: 40px; max-width: 600px; margin-inline: auto; opacity: 0.8;">${c.subtext}</p>
              <div style="display: flex; gap: 16px; justify-content: center;">
                <a href="${headerNav[2]?.href || '#pricing'}" class="btn btn-primary" ${editable} data-key="cta1">${c.cta1}</a>
                <a href="${headerNav[0]?.href || '#features'}" class="btn btn-secondary" ${editable} data-key="cta2">${c.cta2}</a>
              </div>
            </div>
            ${c.image ? `<div style="position: absolute; inset: 0; z-index: 0; opacity: 0.15;"><img src="${c.image}" style="width: 100%; height: 100%; object-fit: cover;" alt="Hero background"/></div>` : ''}
          </section>
        `;
      case 'Features':
        if (layoutPack === 'saas') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
              <div class="container">
                <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 42px; font-size: 2.4rem;">${c.headline}</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px;">
                  <div class="saas-feature" style="padding: 26px; border-radius: var(--radius);">
                    <h3 ${editable} data-key="f1Title" style="margin-bottom: 10px;">${c.f1Title}</h3>
                    <p ${editable} data-key="f1Text" style="opacity: 0.8;">${c.f1Text}</p>
                  </div>
                  <div class="saas-feature" style="padding: 26px; border-radius: var(--radius);">
                    <h3 ${editable} data-key="f2Title" style="margin-bottom: 10px;">${c.f2Title}</h3>
                    <p ${editable} data-key="f2Text" style="opacity: 0.8;">${c.f2Text}</p>
                  </div>
                  <div class="saas-feature" style="padding: 26px; border-radius: var(--radius);">
                    <h3 ${editable} data-key="f3Title" style="margin-bottom: 10px;">${c.f3Title}</h3>
                    <p ${editable} data-key="f3Text" style="opacity: 0.8;">${c.f3Text}</p>
                  </div>
                </div>
              </div>
            </section>
          `;
        }
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="background-color: rgba(0,0,0,0.02);">
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 48px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px;">
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <h3 ${editable} data-key="f1Title" style="margin-bottom: 16px;">${c.f1Title}</h3>
                  <p ${editable} data-key="f1Text" style="opacity: 0.8;">${c.f1Text}</p>
                </div>
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <h3 ${editable} data-key="f2Title" style="margin-bottom: 16px;">${c.f2Title}</h3>
                  <p ${editable} data-key="f2Text" style="opacity: 0.8;">${c.f2Text}</p>
                </div>
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <h3 ${editable} data-key="f3Title" style="margin-bottom: 16px;">${c.f3Title}</h3>
                  <p ${editable} data-key="f3Text" style="opacity: 0.8;">${c.f3Text}</p>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'About':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container" style="display: flex; gap: 48px; align-items: center; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 300px;">
                <h2 ${editable} data-key="headline" style="font-size: 2.5rem; margin-bottom: 24px;">${c.headline}</h2>
                <p ${editable} data-key="text" style="font-size: 1.1rem; opacity: 0.8;">${c.text}</p>
              </div>
              <div style="flex: 1; min-width: 300px;">
                ${c.image ? `<img src="${c.image}" style="border-radius: var(--radius); box-shadow: 0 8px 32px rgba(0,0,0,0.1);" alt="About"/>` : ''}
              </div>
            </div>
          </section>
        `;
      case 'Gallery':
        if (layoutPack === 'portfolio' || layoutPack === 'agency') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
              <div class="container">
                <h2 ${editable} data-key="headline" style="margin-bottom: 38px; font-size: 2.4rem;">${c.headline}</h2>
                <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px;">
                  <div class="${layoutPack === 'agency' ? 'agency-work' : ''}" style="border-radius: var(--radius); overflow: hidden;">
                    ${c.img1 ? `<img src="${c.img1}" class="portfolio-image" style="width: 100%; height: 100%; min-height: 280px; object-fit: cover;" alt="Gallery 1"/>` : ''}
                  </div>
                  <div style="display: grid; gap: 16px;">
                    <div class="${layoutPack === 'agency' ? 'agency-work' : ''}" style="border-radius: var(--radius); overflow: hidden;">
                      ${c.img2 ? `<img src="${c.img2}" class="portfolio-image" style="width: 100%; min-height: 132px; object-fit: cover;" alt="Gallery 2"/>` : ''}
                    </div>
                    <div class="${layoutPack === 'agency' ? 'agency-work' : ''}" style="border-radius: var(--radius); overflow: hidden;">
                      ${c.img3 ? `<img src="${c.img3}" class="portfolio-image" style="width: 100%; min-height: 132px; object-fit: cover;" alt="Gallery 3"/>` : ''}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          `;
        }
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 48px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
                ${c.img1 ? `<img src="${c.img1}" style="border-radius: var(--radius); width: 100%; aspect-ratio: 1; object-fit: cover;" alt="Gallery 1"/>` : ''}
                ${c.img2 ? `<img src="${c.img2}" style="border-radius: var(--radius); width: 100%; aspect-ratio: 1; object-fit: cover;" alt="Gallery 2"/>` : ''}
                ${c.img3 ? `<img src="${c.img3}" style="border-radius: var(--radius); width: 100%; aspect-ratio: 1; object-fit: cover;" alt="Gallery 3"/>` : ''}
              </div>
            </div>
          </section>
        `;
      case 'Pricing':
        if (layoutPack === 'fintech' || layoutPack === 'saas') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
              <div class="container">
                <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 34px; font-size: 2.4rem;">${c.headline}</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; align-items: stretch;">
                  <div style="padding: 28px; border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.1); background: var(--bg-color);">
                    <div style="font-size: 12px; letter-spacing: .08em; text-transform: uppercase; opacity: .62; margin-bottom: 8px;">Starter</div>
                    <h3 ${editable} data-key="p1Name">${c.p1Name}</h3>
                    <div ${editable} data-key="p1Price" style="font-size: 2rem; font-weight: 700; margin: 14px 0 20px;">${c.p1Price}</div>
                    <button class="btn btn-secondary" style="width:100%;" onclick="alert('Plan selected: ${c.p1Name}')">Choose Plan</button>
                  </div>
                  <div style="padding: 30px; border-radius: var(--radius); background: var(--primary-color); color: var(--bg-color); border: 1px solid transparent; transform: translateY(-6px);">
                    <div style="font-size: 12px; letter-spacing: .08em; text-transform: uppercase; opacity: .85; margin-bottom: 8px;">Most Popular</div>
                    <h3 ${editable} data-key="p2Name">${c.p2Name}</h3>
                    <div ${editable} data-key="p2Price" style="font-size: 2.1rem; font-weight: 700; margin: 14px 0 20px;">${c.p2Price}</div>
                    <button class="btn btn-secondary" style="background: var(--bg-color); color: var(--primary-color); width:100%;" onclick="alert('Plan selected: ${c.p2Name}')">Choose Plan</button>
                  </div>
                  <div style="padding: 28px; border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.1); background: var(--bg-color);">
                    <div style="font-size: 12px; letter-spacing: .08em; text-transform: uppercase; opacity: .62; margin-bottom: 8px;">Scale</div>
                    <h3 ${editable} data-key="p3Name">${c.p3Name}</h3>
                    <div ${editable} data-key="p3Price" style="font-size: 2rem; font-weight: 700; margin: 14px 0 20px;">${c.p3Price}</div>
                    <button class="btn btn-secondary" style="width:100%;" onclick="alert('Plan selected: ${c.p3Name}')">Choose Plan</button>
                  </div>
                </div>
              </div>
            </section>
          `;
        }
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 48px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 32px;">
                <div style="padding: 40px; text-align: center; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--radius);">
                  <h3 ${editable} data-key="p1Name" style="margin-bottom: 16px;">${c.p1Name}</h3>
                  <div ${editable} data-key="p1Price" style="font-size: 2.5rem; font-weight: bold; margin-bottom: 24px;">${c.p1Price}</div>
                  <button class="btn btn-secondary" onclick="alert('Plan selected: ${c.p1Name}')">Choose Plan</button>
                </div>
                <div style="padding: 40px; text-align: center; background: var(--primary-color); color: var(--bg-color); border-radius: var(--radius); transform: scale(1.05);">
                  <h3 ${editable} data-key="p2Name" style="margin-bottom: 16px;">${c.p2Name}</h3>
                  <div ${editable} data-key="p2Price" style="font-size: 2.5rem; font-weight: bold; margin-bottom: 24px;">${c.p2Price}</div>
                  <button class="btn btn-secondary" style="background: var(--bg-color); color: var(--primary-color);" onclick="alert('Plan selected: ${c.p2Name}')">Choose Plan</button>
                </div>
                <div style="padding: 40px; text-align: center; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--radius);">
                  <h3 ${editable} data-key="p3Name" style="margin-bottom: 16px;">${c.p3Name}</h3>
                  <div ${editable} data-key="p3Price" style="font-size: 2.5rem; font-weight: bold; margin-bottom: 24px;">${c.p3Price}</div>
                  <button class="btn btn-secondary" onclick="alert('Plan selected: ${c.p3Name}')">Choose Plan</button>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'Testimonials':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="background-color: rgba(0,0,0,0.02);">
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 48px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px;">
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <p ${editable} data-key="t1Text" style="font-style: italic; opacity: 0.8; margin-bottom: 16px;">"${c.t1Text}"</p>
                  <strong ${editable} data-key="t1Author">${c.t1Author}</strong>
                </div>
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <p ${editable} data-key="t2Text" style="font-style: italic; opacity: 0.8; margin-bottom: 16px;">"${c.t2Text}"</p>
                  <strong ${editable} data-key="t2Author">${c.t2Author}</strong>
                </div>
                <div style="padding: 32px; background: var(--bg-color); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(0,0,0,0.05);">
                  <p ${editable} data-key="t3Text" style="font-style: italic; opacity: 0.8; margin-bottom: 16px;">"${c.t3Text}"</p>
                  <strong ${editable} data-key="t3Author">${c.t3Author}</strong>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'FAQ':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container" style="max-width: 900px;">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 40px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: 1fr; gap: 12px;">
                <details style="padding: 16px 18px; border: 1px solid rgba(0,0,0,0.12); border-radius: var(--radius); background: var(--bg-color);">
                  <summary ${editable} data-key="q1" style="cursor: pointer; font-weight: 600;">${c.q1}</summary>
                  <div ${editable} data-key="a1" style="opacity: 0.8; margin-top: 10px;">${c.a1}</div>
                </details>
                <details style="padding: 16px 18px; border: 1px solid rgba(0,0,0,0.12); border-radius: var(--radius); background: var(--bg-color);">
                  <summary ${editable} data-key="q2" style="cursor: pointer; font-weight: 600;">${c.q2}</summary>
                  <div ${editable} data-key="a2" style="opacity: 0.8; margin-top: 10px;">${c.a2}</div>
                </details>
                <details style="padding: 16px 18px; border: 1px solid rgba(0,0,0,0.12); border-radius: var(--radius); background: var(--bg-color);">
                  <summary ${editable} data-key="q3" style="cursor: pointer; font-weight: 600;">${c.q3}</summary>
                  <div ${editable} data-key="a3" style="opacity: 0.8; margin-top: 10px;">${c.a3}</div>
                </details>
              </div>
            </div>
          </section>
        `;
      case 'Stats':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="background-color: rgba(0,0,0,0.02);">
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 40px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
                <div style="padding: 22px; background: var(--bg-color); border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.08); text-align: center;">
                  <div ${editable} data-key="s1Value" style="font-size: 2rem; font-weight: 700;">${c.s1Value}</div>
                  <div ${editable} data-key="s1Label" style="opacity: 0.75;">${c.s1Label}</div>
                </div>
                <div style="padding: 22px; background: var(--bg-color); border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.08); text-align: center;">
                  <div ${editable} data-key="s2Value" style="font-size: 2rem; font-weight: 700;">${c.s2Value}</div>
                  <div ${editable} data-key="s2Label" style="opacity: 0.75;">${c.s2Label}</div>
                </div>
                <div style="padding: 22px; background: var(--bg-color); border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.08); text-align: center;">
                  <div ${editable} data-key="s3Value" style="font-size: 2rem; font-weight: 700;">${c.s3Value}</div>
                  <div ${editable} data-key="s3Label" style="opacity: 0.75;">${c.s3Label}</div>
                </div>
                <div style="padding: 22px; background: var(--bg-color); border-radius: var(--radius); border: 1px solid rgba(0,0,0,0.08); text-align: center;">
                  <div ${editable} data-key="s4Value" style="font-size: 2rem; font-weight: 700;">${c.s4Value}</div>
                  <div ${editable} data-key="s4Label" style="opacity: 0.75;">${c.s4Label}</div>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'Team':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 40px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px;">
                <div style="padding: 18px; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--radius); background: var(--bg-color);">
                  ${c.m1Img ? `<img src="${c.m1Img}" alt="${c.m1Name}" style="width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: calc(var(--radius) - 2px); margin-bottom: 12px;" />` : ''}
                  <div ${editable} data-key="m1Name" style="font-weight: 700;">${c.m1Name}</div>
                  <div ${editable} data-key="m1Role" style="opacity: 0.75;">${c.m1Role}</div>
                </div>
                <div style="padding: 18px; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--radius); background: var(--bg-color);">
                  ${c.m2Img ? `<img src="${c.m2Img}" alt="${c.m2Name}" style="width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: calc(var(--radius) - 2px); margin-bottom: 12px;" />` : ''}
                  <div ${editable} data-key="m2Name" style="font-weight: 700;">${c.m2Name}</div>
                  <div ${editable} data-key="m2Role" style="opacity: 0.75;">${c.m2Role}</div>
                </div>
                <div style="padding: 18px; border: 1px solid rgba(0,0,0,0.1); border-radius: var(--radius); background: var(--bg-color);">
                  ${c.m3Img ? `<img src="${c.m3Img}" alt="${c.m3Name}" style="width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: calc(var(--radius) - 2px); margin-bottom: 12px;" />` : ''}
                  <div ${editable} data-key="m3Name" style="font-weight: 700;">${c.m3Name}</div>
                  <div ${editable} data-key="m3Role" style="opacity: 0.75;">${c.m3Role}</div>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'Blog':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="background-color: rgba(0,0,0,0.02);">
            <div class="container">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 40px; font-size: 2.5rem;">${c.headline}</h2>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px;">
                <article style="padding: 22px; border-radius: var(--radius); background: var(--bg-color); border: 1px solid rgba(0,0,0,0.1);">
                  <h3 ${editable} data-key="p1Title" style="margin-bottom: 10px;">${c.p1Title}</h3>
                  <p ${editable} data-key="p1Text" style="opacity: 0.8;">${c.p1Text}</p>
                </article>
                <article style="padding: 22px; border-radius: var(--radius); background: var(--bg-color); border: 1px solid rgba(0,0,0,0.1);">
                  <h3 ${editable} data-key="p2Title" style="margin-bottom: 10px;">${c.p2Title}</h3>
                  <p ${editable} data-key="p2Text" style="opacity: 0.8;">${c.p2Text}</p>
                </article>
                <article style="padding: 22px; border-radius: var(--radius); background: var(--bg-color); border: 1px solid rgba(0,0,0,0.1);">
                  <h3 ${editable} data-key="p3Title" style="margin-bottom: 10px;">${c.p3Title}</h3>
                  <p ${editable} data-key="p3Text" style="opacity: 0.8;">${c.p3Text}</p>
                </article>
              </div>
            </div>
          </section>
        `;
      case 'Contact':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
            <div class="container" style="max-width: 600px;">
              <h2 ${editable} data-key="headline" style="text-align: center; margin-bottom: 16px; font-size: 2.5rem;">${c.headline}</h2>
              <p ${editable} data-key="subtext" style="text-align: center; opacity: 0.7; margin-bottom: 40px;">${c.subtext}</p>
              <form onsubmit="event.preventDefault(); alert('Message sent! (demo)');" style="display: flex; flex-direction: column; gap: 16px;">
                <input type="text" placeholder="Your Name" style="padding: 14px 16px; border: 1px solid rgba(0,0,0,0.15); border-radius: var(--radius); font-family: inherit; font-size: 14px; background: var(--bg-color);" required />
                <input type="email" placeholder="Your Email" style="padding: 14px 16px; border: 1px solid rgba(0,0,0,0.15); border-radius: var(--radius); font-family: inherit; font-size: 14px; background: var(--bg-color);" required />
                <textarea placeholder="Your Message" rows="5" style="padding: 14px 16px; border: 1px solid rgba(0,0,0,0.15); border-radius: var(--radius); font-family: inherit; font-size: 14px; resize: vertical; background: var(--bg-color);" required></textarea>
                <button type="submit" class="btn btn-primary" style="width: 100%; padding: 14px;">${c.buttonText || 'Send Message'}</button>
              </form>
            </div>
          </section>
        `;
      case 'CTA':
        if (layoutPack === 'portfolio') {
          return `
            <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle}>
              <div class="container" style="max-width: 760px;">
                <span class="portfolio-chip">Open for freelance projects</span>
                <h2 ${editable} data-key="headline" style="font-size: 2.5rem; margin: 10px 0 14px;">${c.headline}</h2>
                <p ${editable} data-key="subtext" style="opacity: .8; margin-bottom: 24px;">${c.subtext}</p>
                <a href="${headerCtaHref}" class="btn btn-primary" ${editable} data-key="buttonText">${c.buttonText}</a>
              </div>
            </section>
          `;
        }
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="background: var(--primary-color); color: var(--bg-color); text-align: center;">
            <div class="container" style="max-width: 700px;">
              <h2 ${editable} data-key="headline" style="font-size: 2.5rem; margin-bottom: 16px; color: var(--bg-color);">${c.headline}</h2>
              <p ${editable} data-key="subtext" style="opacity: 0.9; margin-bottom: 32px; font-size: 1.1rem;">${c.subtext}</p>
              <a href="${headerCtaHref}" class="btn btn-secondary" style="background: var(--bg-color); color: var(--primary-color);" ${editable} data-key="buttonText">${c.buttonText}</a>
            </div>
          </section>
        `;
      case 'ResumeDocument':
        return `
          <section id="${computedAnchor}" class="section" ${sectionAttr} ${sectionVarStyle} style="padding: 24px 12px;">
            <div class="container" style="max-width: 900px; text-align: left;">
              <div style="background: white; color: #0f172a; border: 1px solid #e5e7eb; box-shadow: 0 12px 28px rgba(15,23,42,0.08); padding: 28px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px;">
                  <div>
                    <h1 ${editable} data-key="name" style="font-size: 2rem; margin: 0 0 4px;">${c.name}</h1>
                    <div ${editable} data-key="role" style="font-size: 1.05rem; font-weight: 600; color: #334155;">${c.role}</div>
                  </div>
                  <div ${editable} data-key="contact" style="font-size: 0.9rem; line-height: 1.6; color: #334155; text-align: right;">${nl2br(c.contact)}</div>
                </div>

                <div style="margin-bottom: 12px;">
                  <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Professional Summary</h3>
                  <p ${editable} data-key="summary" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.summary)}</p>
                </div>

                <div style="margin-bottom: 12px;">
                  <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Skills</h3>
                  <p ${editable} data-key="skills" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.skills)}</p>
                </div>

                <div style="margin-bottom: 12px;">
                  <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Experience</h3>
                  <p ${editable} data-key="experience" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.experience)}</p>
                </div>

                <div style="margin-bottom: 12px;">
                  <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Projects</h3>
                  <p ${editable} data-key="projects" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.projects)}</p>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  <div>
                    <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Education</h3>
                    <p ${editable} data-key="education" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.education)}</p>
                  </div>
                  <div>
                    <h3 style="font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 6px; color: #475569;">Certifications</h3>
                    <p ${editable} data-key="certifications" style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${nl2br(c.certifications)}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;
      case 'Footer':
        return `
          <footer ${sectionAttr} id="${computedAnchor}" style="padding: 60px 20px; background-color: var(--secondary-color); color: var(--bg-color);">
            <div class="container" style="display: flex; flex-wrap: wrap; gap: 40px; justify-content: space-between; align-items: flex-start;">
              <div style="flex: 1; min-width: 200px;">
                <h3 ${editable} data-key="logo" style="margin-bottom: 12px; color: var(--bg-color);">${c.logo || c.text?.split('©')[0]?.trim() || 'Brand'}</h3>
                <p ${editable} data-key="text" style="opacity: 0.7; font-size: 14px;">${c.text}</p>
              </div>
              <div style="display: flex; gap: 32px; flex-wrap: wrap;">
                <div>
                  <h4 style="margin-bottom: 12px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.6; color: var(--bg-color);">Links</h4>
                  <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; opacity: 0.8;">
                    <a href="${headerNav[0]?.href || '#features'}" style="color: var(--bg-color);">${headerSection?.content?.link1 || 'Features'}</a>
                    <a href="${headerNav[1]?.href || '#about'}" style="color: var(--bg-color);">${headerSection?.content?.link2 || 'About'}</a>
                    <a href="${headerNav[2]?.href || '#pricing'}" style="color: var(--bg-color);">${headerSection?.content?.link3 || 'Pricing'}</a>
                    <a href="${headerCtaHref}" style="color: var(--bg-color);">Contact</a>
                  </div>
                </div>
                <div>
                  <h4 style="margin-bottom: 12px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.6; color: var(--bg-color);">Social</h4>
                  <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; opacity: 0.8;">
                    <a href="#" style="color: var(--bg-color);">Twitter</a>
                    <a href="#" style="color: var(--bg-color);">LinkedIn</a>
                    <a href="#" style="color: var(--bg-color);">GitHub</a>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        `;
      default:
        return `<div ${sectionAttr} style="padding: 40px; text-align: center; border: 1px dashed #ccc;">Unknown section type: ${type}</div>`;
    }
  }).join('\n');

  // Inject Editor Scripts
  const editorScript = !isExport ? `
    <script>
      document.body.addEventListener('click', (e) => {
        const editableEl = e.target.closest('[data-editable="true"]');
        const anchor = e.target.closest('a');

        // Allow in-canvas navigation (smooth scroll) for non-editable anchor links.
        // This fixes Header/Footer links not scrolling inside the editor.
        if (anchor && !editableEl) {
          const href = anchor.getAttribute('href') || '';
          if (href === '#') {
            e.preventDefault();
            return;
          }
          if (href.startsWith('#') && href.length > 1) {
            const target = document.querySelector(href);
            if (target) {
              e.preventDefault();
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            return;
          }
        }

        // Click-to-edit for editable elements
        if (editableEl) {
          e.preventDefault();
          e.stopPropagation();
          const sectionEl = editableEl.closest('[data-section-id]');
          if (!sectionEl) return;
          const sectionId = sectionEl.getAttribute('data-section-id');
          const key = editableEl.getAttribute('data-key');
          window.parent.postMessage({ type: 'ELEMENT_CLICKED', sectionId, key }, '*');

          editableEl.contentEditable = 'true';
          editableEl.focus();
          return;
        }

        // Otherwise, select the section in the editor UI
        const sectionEl = e.target.closest('[data-section-id]');
        if (sectionEl) {
          const sectionId = sectionEl.getAttribute('data-section-id');
          window.parent.postMessage({ type: 'SECTION_CLICKED', sectionId }, '*');
        }
      });

      // Handle inline text editing
      document.body.addEventListener('input', (e) => {
        if (e.target.hasAttribute('data-editable')) {
          const sectionEl = e.target.closest('[data-section-id]');
          if (!sectionEl) return;
          const sectionId = sectionEl.getAttribute('data-section-id');
          const key = e.target.getAttribute('data-key');
          const value = e.target.innerText;
          window.parent.postMessage({ type: 'TEXT_EDITED', sectionId, key, value }, '*');
        }
      });
      
      // NOTE: We intentionally do NOT globally block <a> clicks.
      // In the editor, we only prevent default when:
      // - Editing an editable element, or
      // - Handling smooth scrolling for in-page anchors.

      // Listen for scroll-to-section commands from the parent
      window.addEventListener('message', (e) => {
        if (e.data && e.data.type === 'SCROLL_TO_SECTION') {
          const sectionId = e.data.sectionId;
          const el = document.querySelector('[data-section-id="' + sectionId + '"]');
          if (el) {
            // Remove previous highlight
            document.querySelectorAll('.section-highlight').forEach(s => s.classList.remove('section-highlight'));
            // Scroll to section
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            // Highlight it briefly
            el.classList.add('section-highlight');
            setTimeout(() => el.classList.remove('section-highlight'), 2000);
          }
        }
      });
    </script>
  ` : '';

  // Add smooth scrolling script for the exported site
  const exportScript = isExport ? `
    <script>
      // Smooth scroll for anchor links
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });
    </script>
  ` : '';

  const fonts = `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=${globalStyles.headingFont.replace(/ /g, '+')}:wght@400;600;700&family=${globalStyles.bodyFont.replace(/ /g, '+')}:wght@400;500;600&display=swap" rel="stylesheet">
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${seoData?.title || 'Template'}</title>
      <meta name="description" content="${seoData?.description || ''}">
      <meta property="og:title" content="${seoData?.ogTitle || seoData?.title || 'Template'}">
      <meta property="og:description" content="${seoData?.ogDescription || seoData?.description || ''}">
      ${seoData?.ogImage ? `<meta property="og:image" content="${seoData.ogImage}">` : ''}
      <meta name="twitter:card" content="${seoData?.twitterCard || 'summary_large_image'}">
      <meta name="twitter:title" content="${seoData?.ogTitle || seoData?.title || 'Template'}">
      <meta name="twitter:description" content="${seoData?.ogDescription || seoData?.description || ''}">
      ${seoData?.ogImage ? `<meta name="twitter:image" content="${seoData.ogImage}">` : ''}
      ${customHead}
      ${fonts}
      <style>
        ${cssVars}
        ${baseCSS}
        ${customCss}
      </style>
    </head>
    <body>
      ${sectionsHTML}
      ${customBody}
      ${editorScript}
      ${exportScript}
      ${isCustomJsEnabled && customJs ? `<script>${customJs}</script>` : ''}
    </body>
    </html>
  `;
};
