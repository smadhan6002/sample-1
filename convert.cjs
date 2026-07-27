const fs = require('fs');
const cheerio = require('cheerio');

const html = fs.readFileSync('old_index.html', 'utf-8');
const $ = cheerio.load(html);

// Remove scripts, styles and lovable badge
$('script').remove();
$('#lovable-badge').remove();

// Get the body content
let bodyHtml = $('body').html();

// Convert HTML to JSX
bodyHtml = bodyHtml
  .replace(/class=/g, 'className=')
  .replace(/stroke-width=/g, 'strokeWidth=')
  .replace(/stroke-linecap=/g, 'strokeLinecap=')
  .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
  .replace(/clip-rule=/g, 'clipRule=')
  .replace(/fill-rule=/g, 'fillRule=')
  .replace(/charSet=/g, 'charSet=')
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
  .replace(/<hr(.*?)>/g, (match, p1) => {
    if (p1.endsWith('/')) return match;
    return `<hr${p1} />`;
  });

const appJsx = `import React from 'react';

function App() {
  return (
    <>
      ${bodyHtml}
    </>
  );
}

export default App;
`;

fs.writeFileSync('src/App.jsx', appJsx);
console.log("App.jsx created successfully!");
