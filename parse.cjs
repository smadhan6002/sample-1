const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');

const files = {
  'Home': 'old_index.html',
  'About': 'about.html',
  'Services': 'services.html',
  'Founder': 'founder.html',
  'Contact': 'contact.html'
};

function htmlToJSX(html) {
  let jsx = html
    .replace(/class=/g, 'className=')
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/charSet=/g, 'charSet=')
    .replace(/style="animation-delay:(\d+)ms"/g, "style={{ animationDelay: '$1ms' }}")
    .replace(/style="([^"]+)"/g, (match, p1) => {
      // generic catch all for other styles to avoid crashes
      // convert things like "color: red;" to React style object
      if (p1.includes('animation-delay')) return match; // Already handled above
      const rules = p1.split(';').filter(Boolean).map(rule => {
        const [key, value] = rule.split(':').map(s => s.trim());
        if (!key || !value) return '';
        const camelKey = key.replace(/-([a-z])/g, g => g[1].toUpperCase());
        return `${camelKey}: '${value}'`;
      }).filter(Boolean).join(', ');
      return `style={{ ${rules} }}`;
    })
    .replace(/<!--.*?-->/g, '') // remove comments
    .replace(/<img(.*?)>/g, (match, p1) => {
      if (p1.endsWith('/')) return match;
      return `<img${p1} />`;
    })
    .replace(/<br(.*?)>/g, (match, p1) => {
      if (p1.endsWith('/')) return match;
      return `<br${p1} />`;
    })
    .replace(/<path(.*?)><\/path>/g, '<path$1 />')
    .replace(/<circle(.*?)><\/circle>/g, '<circle$1 />')
    .replace(/<rect(.*?)><\/rect>/g, '<rect$1 />')
    .replace(/<input(.*?)>/g, (match, p1) => {
      if (p1.endsWith('/')) return match;
      return `<input${p1} />`;
    })
    .replace(/<hr(.*?)>/g, (match, p1) => {
      if (p1.endsWith('/')) return match;
      return `<hr${p1} />`;
    });
  return jsx;
}

let layoutCreated = false;

for (const [componentName, fileName] of Object.entries(files)) {
  const content = fs.readFileSync(fileName, 'utf-8');
  const $ = cheerio.load(content);
  
  // Remove scripts, styles and lovable badge
  $('script').remove();
  $('style').remove();
  $('#lovable-badge').remove();
  
  if (!layoutCreated) {
    const headerHtml = $('header').prop('outerHTML') || '';
    const footerHtml = $('footer').prop('outerHTML') || '';
    
    if (headerHtml && footerHtml) {
      const headerJSX = htmlToJSX(headerHtml);
      const footerJSX = htmlToJSX(footerHtml);
      
      const layoutContent = `
import React from 'react';
import { Outlet } from 'react-router-dom';

function Layout() {
  return (
    <>
      ${headerJSX}
      <main>
        <Outlet />
      </main>
      ${footerJSX}
    </>
  );
}

export default Layout;
      `;
      fs.writeFileSync('src/components/Layout.jsx', layoutContent);
      layoutCreated = true;
    }
  }
  
  const mainHtml = $('main').html() || '';
  if (mainHtml) {
    let pageJSX = htmlToJSX(mainHtml);
    
    const pageContent = `
import React from 'react';

function ${componentName}() {
  return (
    <>
      ${pageJSX}
    </>
  );
}

export default ${componentName};
    `;
    fs.writeFileSync(`src/pages/${componentName}.jsx`, pageContent);
    console.log(`Created ${componentName}.jsx`);
  }
}
