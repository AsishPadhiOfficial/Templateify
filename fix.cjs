const fs = require('fs');
let content = fs.readFileSync('src/utils/htmlGenerator.js', 'utf8');
content = content.replace(/\\`/g, '`').replace(/\\\${/g, '${');
fs.writeFileSync('src/utils/htmlGenerator.js', content);
