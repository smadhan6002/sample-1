const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');

function htmlToJSX(html) {
  return html
    .replace(/class=/g, 'className=')
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/charSet=/g, 'charSet=')
    .replace(/style="animation-delay:(\d+)ms"/g, "style={{ animationDelay: '$1ms' }}")
    .replace(/style="([^"]+)"/g, (match, p1) => {
      if (p1.includes('animation-delay')) return match; 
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
}

// Get home header
const homeHtml = fs.readFileSync('temp_html/old_index.html', 'utf-8');
const $home = cheerio.load(homeHtml);
$home('#lovable-badge').remove();
const homeHeaderJSX = htmlToJSX($home('header').prop('outerHTML') || '');
const footerJSX = htmlToJSX($home('footer').prop('outerHTML') || '');

// Get inner header
const innerHtml = fs.readFileSync('temp_html/founder.html', 'utf-8');
const $inner = cheerio.load(innerHtml);
$inner('#lovable-badge').remove();
const innerHeaderJSX = htmlToJSX($inner('header').prop('outerHTML') || '');

const layoutContent = `
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';

function Layout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <>
      {isHome ? (
        ${homeHeaderJSX}
      ) : (
        ${innerHeaderJSX}
      )}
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
console.log('Layout.jsx updated with conditional header!');
