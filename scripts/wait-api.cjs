const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

async function main() {
  for (const directory of ['reports/api', 'reports/bdd', 'reports/http']) {
    fs.mkdirSync(directory, { recursive: true });
  }
  const base = process.env.API_URL || 'http://localhost:3000';
  for (let attempt = 0; attempt < 90; attempt++) {
    try {
      const response = await fetch(`${base}/api/saude`, { signal: AbortSignal.timeout(2000) });
      const body = await response.json();
      if (response.ok && body.status === 'ok') {
        fs.writeFileSync(path.join('reports', 'environment.json'), JSON.stringify({
          executedAt: new Date().toISOString(), api: base, node: process.version,
          platform: process.platform, timezone: 'America/Sao_Paulo'
        }, null, 2));
        return;
      }
    } catch {}
    await delay(2000);
  }
  throw new Error('A API não ficou disponível dentro de 180 segundos. Confira os logs do Compose.');
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
