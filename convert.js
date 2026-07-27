const fs = require('fs');
const path = require('path');

const files = {
  'Home': 'old_index.html',
  'About': 'about.html',
  'Services': 'services.html',
  'Founder': 'founder.html',
  'Contact': 'contact.html'
};

function htmlToJSX(html) {
  // Convert standard HTML to JSX
  let jsx = html;
  
  // Replace class with className
  jsx = jsx.replace(/class="/g, 'className="');
  
  // Replace self closing tags
  const selfClosing = ['img', 'br', 'hr', 'input', 'meta', 'link'];
  selfClosing.forEach(tag => {
    const regex = new RegExp(`<${tag}([^>]*[^/])>`, 'g');
    jsx = jsx.replace(regex, `<${tag}$1 />`);
  });
  
  // Some inline style fixing if any (probably none in this)
  
  return jsx;
}

const headerRegex = /<header.*?<\/header>/s;
const footerRegex = /<footer.*?<\/footer>/s;
const mainRegex = /<main>(.*?)<\/main>/s;

let layoutCreated = false;

for (const [componentName, fileName] of Object.entries(files)) {
  const content = fs.readFileSync(path.join(__dirname, fileName), 'utf-8');
  
  if (!layoutCreated) {
    const headerMatch = content.match(headerRegex);
    const footerMatch = content.match(footerRegex);
    
    if (headerMatch && footerMatch) {
      const headerJSX = htmlToJSX(headerMatch[0]);
      const footerJSX = htmlToJSX(footerMatch[0]);
      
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
      fs.writeFileSync(path.join(__dirname, 'src/components/Layout.jsx'), layoutContent);
      layoutCreated = true;
    }
  }
  
  const mainMatch = content.match(mainRegex);
  if (mainMatch) {
    let pageJSX = htmlToJSX(mainMatch[1]);
    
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
    fs.writeFileSync(path.join(__dirname, `src/pages/${componentName}.jsx`), pageContent);
    console.log(`Created ${componentName}.jsx`);
  }
}
