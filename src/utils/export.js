import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { generateHTML } from './htmlGenerator';

export const exportTemplate = async (editorState) => {
  const zip = new JSZip();
  const folderName = editorState.seoData.title ? editorState.seoData.title.toLowerCase().replace(/\s+/g, '-') : 'my-website';
  const siteFolder = zip.folder(folderName);
  const customCode = editorState.customCode || {};
  const customCss = customCode.css || '';
  const customJs = customCode.js || '';
  const customHead = customCode.head || '';
  const isCustomJsEnabled = customCode.jsEnabled !== false;
  const seo = editorState.seoData || {};

  const bundleDataImages = (html) => {
    // Find <img src="data:image/..."> and write them to assets/images
    const assetsFolder = siteFolder.folder('assets').folder('images');
    let idx = 0;
    const map = new Map();

    const dataUrlRegex = /src="(data:image\/[a-zA-Z0-9.+-]+;base64,[^"]+)"/g;
    let match;
    while ((match = dataUrlRegex.exec(html)) !== null) {
      const dataUrl = match[1];
      if (map.has(dataUrl)) continue;

      const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
      if (!m) continue;
      const mime = m[1];
      const b64 = m[2];
      const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
      const filename = `img-${String(++idx).padStart(3, '0')}.${ext}`;

      // Convert base64 to Uint8Array
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      assetsFolder.file(filename, bytes, { binary: true });
      map.set(dataUrl, `assets/images/${filename}`);
    }

    // Replace data URLs with relative file paths
    let out = html;
    for (const [dataUrl, path] of map.entries()) {
      out = out.split(dataUrl).join(path);
    }
    return out;
  };
  
  // 1. Generate HTML (we'll modify generateHTML to return just body HTML if we extract CSS)
  // For simplicity and robustness, we can just use the full HTML string from generateHTML
  // but let's separate them to follow the exact spec.
  
  const { globalStyles } = editorState;
  
  // Extract CSS
  const cssContent = `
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

* { box-sizing: border-box; margin: 0; padding: 0; }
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
}
.btn:hover { opacity: 0.9; }
.btn-primary { background-color: var(--primary-color); color: var(--bg-color); }
.btn-secondary { background-color: var(--secondary-color); color: var(--bg-color); }

/* Mobile-first responsive defaults */
header .container { gap: 16px; }
nav { flex-wrap: wrap; }

@media (max-width: 768px) {
  body { font-size: calc(var(--body-size) * var(--mobile-type-scale)); }
  h1 { font-size: calc(2.25rem * var(--heading-scale)); }
  h2 { font-size: calc(1.9rem * var(--heading-scale)); }
  h3 { font-size: calc(1.25rem * var(--heading-scale)); }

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

${customCss}
  `;

  // Extract JS
  const jsContent = `
// Template Interactions
document.addEventListener('DOMContentLoaded', () => {
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Mobile navigation toggle (if implemented in template)
  console.log('Template initialized successfully.');
});

${isCustomJsEnabled ? customJs : ''}
  `;

  // Generate HTML (but without the injected styles to link external instead)
  // We use generateHTML with a flag to just get the body innerHTML, 
  // or we can just replace the <style> block with <link rel="stylesheet" href="style.css">
  let fullHtml = generateHTML(editorState, true);
  
  // Regex to remove the <style>...</style> block completely and replace it with external links
  fullHtml = fullHtml.replace(/<style>[\s\S]*?<\/style>/i, '<link rel="stylesheet" href="style.css">');

  // Inject any custom <head> tags (analytics, extra meta, etc.)
  if (customHead && customHead.trim()) {
    fullHtml = fullHtml.replace('</head>', `${customHead}\n</head>`);
  }
  
  // Inject script tag before closing body
  fullHtml = fullHtml.replace('</body>', '<script src="script.js"></script>\n</body>');

  // Bundle uploaded images (data URLs) into assets/images and rewrite HTML
  fullHtml = bundleDataImages(fullHtml);

  // README
  const readmeContent = `
# ${editorState.seoData.title || 'My Website'}

This website was generated using Templateify.

## File Structure
- \`index.html\` - The main webpage
- \`style.css\` - All styling and variables
- \`script.js\` - Interactivity and smooth scrolling
- \`assets/\` - Images and fonts

## How to deploy
1. **GitHub Pages**: Upload this entire folder to a new GitHub repository and enable GitHub Pages in the settings.
2. **Netlify**: Drag and drop this folder into the Netlify Drop interface (app.netlify.com/drop).
3. **Vercel**: Install Vercel CLI and run \`vercel\` inside this directory.

Enjoy your new beautiful website!
  `;

  // Add files to zip
  siteFolder.file('index.html', fullHtml);
  siteFolder.file('style.css', cssContent);
  siteFolder.file('script.js', jsContent);
  siteFolder.file('README.md', readmeContent);
  siteFolder.file(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nSitemap: ${
      seo.siteUrl ? `${seo.siteUrl.replace(/\/$/, '')}/sitemap.xml` : 'https://yourdomain.com/sitemap.xml'
    }\n`
  );
  const baseUrl = (seo.siteUrl || 'https://yourdomain.com').replace(/\/$/, '');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url><loc>${baseUrl}/</loc></url>\n` +
    `</urlset>\n`;
  siteFolder.file('sitemap.xml', sitemap);
  siteFolder.file('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${(editorState.globalStyles?.primaryColor || '#111').replace(/"/g, '')}"/><text x="50%" y="54%" font-size="28" text-anchor="middle" fill="white" font-family="Arial, sans-serif">${(seo.title || 'T').trim().slice(0,1).toUpperCase()}</text></svg>`);
  // Ensure folders exist (images are created by bundler above)
  siteFolder.folder('assets').folder('fonts');

  // Generate ZIP and download
  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `${folderName}.zip`);
};
