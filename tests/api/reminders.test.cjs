const { execFileSync } = require('node:child_process');
const { HOUR } = require('../support/fixture.cjs');

test('API-N04 RF12 RN15 - lembrete é enviado uma vez e só para consultas ativas', async () => {
  const active = await fixture.consultation({ inicio: new Date(Date.now() + 20 * HOUR), lembreteEnviado: false });
  const cancelled = await fixture.consultation({ inicio: new Date(Date.now() + 21 * HOUR), status: 'CANCELADA', lembreteEnviado: false });
  const command = [
    'const mongoose = require("mongoose");',
    'const { MONGO_URL } = require("./src/config");',
    'const { enviarLembretes } = require("./src/services/notificacoes");',
    'mongoose.connect(MONGO_URL).then(async () => {',
    'await enviarLembretes(); await enviarLembretes();',
    '}).then(() => mongoose.disconnect()).catch(error => { console.error(error); process.exit(1); });'
  ].join('\n');
  const log = execFileSync('docker', [
    'compose', '-f', 'medagenda/docker-compose.yml', '-f', 'docker-compose.test.yml',
    'exec', '-T', 'api', 'node', '-e', command
  ], { encoding: 'utf8', timeout: 20000 });
  fixture.traffic.push({ at: new Date().toISOString(), method: 'service',
    endpoint: 'enviarLembretes (função original, duas chamadas)', output: log });
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'get', '/notificacoes');
  const reminders = response.body.filter(item => item.tipo === 'LEMBRETE');
  expect(reminders.filter(item => item.consulta === String(active._id))).toHaveLength(1);
  expect(reminders.filter(item => item.consulta === String(cancelled._id))).toHaveLength(0);
});
