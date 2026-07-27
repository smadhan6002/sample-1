const fs = require('fs');

function fixLayout() {
  let f = 'src/components/Layout.jsx';
  let c = fs.readFileSync(f, 'utf8');
  c = c.replace(/<Linkto=/g, '<Link to=');
  c = c.replace(/<Link className=\"([^>]*?)\"to=/g, '<Link className=\"$1\" to=');
  fs.writeFileSync(f, c);
}

function fixPage(f) {
  let c = fs.readFileSync(f, 'utf8');
  c = c.replace(/<Linkto=/g, '<Link to=');
  c = c.replace(/<Link className=\"([^>]*?)\"to=/g, '<Link className=\"$1\" to=');
  fs.writeFileSync(f, c);
}

fixLayout();
fixPage('src/pages/Home.jsx');
fixPage('src/pages/Services.jsx');
