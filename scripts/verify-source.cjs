const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const manifest = require('../docs/source-sha256.json');

let errors = 0;
for (const [name, expected] of Object.entries(manifest.files)) {
  const file = path.join(__dirname, '..', 'medagenda', name);
  const actual = fs.existsSync(file) && crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (actual !== expected) {
    console.error(`Arquivo original alterado ou ausente: ${name}`);
    errors++;
  }
}
if (errors) process.exitCode = 1;
else console.log(`${Object.keys(manifest.files).length} arquivos originais conferidos por SHA-256.`);
