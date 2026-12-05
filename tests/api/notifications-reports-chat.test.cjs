const { dateAt } = require('../support/fixture.cjs');

test('API-N01 RN15 - agendamento notifica paciente e médico', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/consultas', fixture.booking());
  expect(response.status).toBe(201);
  for (const user of [fixture.patientUser, fixture.doctor]) {
    const session = await fixture.login(user);
    const notices = await fixture.call(session, 'get', '/notificacoes');
    expect(notices.body.some(item => item.consulta === response.body._id)).toBe(true);
  }
});

test('API-N02 RN15 - marcar todas como lidas zera contador com mais de dez notificações', async () => {
  await fixture.db.collection('notificacaos').insertMany(Array.from({ length: 12 }, () => ({
    usuario: fixture.patientUser._id, tipo: 'INFO', titulo: 'Teste', mensagem: 'Mensagem fictícia', lida: false, createdAt: new Date()
  })));
  const token = await fixture.login(fixture.patientUser);
  expect((await fixture.call(token, 'get', '/notificacoes/contagem')).body.naoLidas).toBe(12);
  expect((await fixture.call(token, 'patch', '/notificacoes/lidas')).status).toBe(200);
  expect((await fixture.call(token, 'get', '/notificacoes/contagem')).body.naoLidas).toBe(0);
});

test('API-N03 RN15 - usuário não marca notificação alheia', async () => {
  const notice = await fixture.db.collection('notificacaos').insertOne({ usuario: fixture.otherPatientUser._id, lida: false });
  const token = await fixture.login(fixture.patientUser);
  expect((await fixture.call(token, 'patch', `/notificacoes/${notice.insertedId}/lida`)).status).toBe(404);
});

test('API-R01 RN16 - relatório inclui o dia final', async () => {
  const consultation = await fixture.consultation({ inicio: dateAt(3), status: 'REALIZADA' });
  const day = dateAt(3).toISOString().slice(0, 10);
  const token = await fixture.login(fixture.admin);
  const response = await fixture.call(token, 'get', `/relatorios/consultas?inicio=${day}&fim=${day}&medicoId=${fixture.doctor._id}`);
  expect(response.status).toBe(200);
  expect(response.body.consultas.map(item => item._id)).toContain(String(consultation._id));
});

test('API-R02 RN16 - taxa de faltas usa realizadas mais faltas como denominador', async () => {
  for (const status of ['REALIZADA', 'FALTOU', 'CANCELADA']) await fixture.consultation({ status });
  const start = dateAt(2).toISOString().slice(0, 10);
  const end = dateAt(4).toISOString().slice(0, 10);
  const token = await fixture.login(fixture.admin);
  const response = await fixture.call(token, 'get', `/relatorios/consultas?inicio=${start}&fim=${end}&medicoId=${fixture.doctor._id}`);
  expect(response.status).toBe(200);
  expect(response.body.taxaFaltas).toBeCloseTo(0.5);
  expect(response.body.taxaCancelamento).toBeCloseTo(1 / 3);
});

test('API-R03 RN17 - financeiro soma apenas realizadas', async () => {
  await fixture.consultation({ status: 'REALIZADA', valor: 200 });
  await fixture.consultation({ status: 'CANCELADA', valor: 300 });
  await fixture.consultation({ status: 'AGENDADA', valor: 400 });
  const start = dateAt(2).toISOString().slice(0, 10);
  const end = dateAt(4).toISOString().slice(0, 10);
  const token = await fixture.login(fixture.admin);
  const response = await fixture.call(token, 'get', `/relatorios/financeiro?inicio=${start}&fim=${end}&medicoId=${fixture.doctor._id}`);
  expect(response.status).toBe(200);
  expect(response.body.receita).toBe(200);
  expect(response.body.atendimentos).toBe(1);
  expect(response.body.ticketMedio).toBe(200);
});

test('API-R04 RN17 - período maior que um ano é recusado', async () => {
  const token = await fixture.login(fixture.admin);
  expect((await fixture.call(token, 'get', '/relatorios/financeiro?inicio=2024-01-01&fim=2026-01-01')).status).toBe(400);
});

test.each([
  ['API-H01', 'dor no peito'], ['API-H02', 'DOR NO PEITO'],
  ['API-H03', 'convulsão'], ['API-H04', 'CONVULSAO'], ['API-H05', 'FALTA DE AR']
])('%s RN18 - urgência em %s orienta ligar 192', async (_, mensagem) => {
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'post', '/chat', { mensagem });
  expect(response.status).toBe(201);
  expect(response.body.texto).toMatch(/192/);
});

test('API-H06 RN18 - próxima consulta aponta a mais próxima', async () => {
  const near = await fixture.newUser('MEDICO', { nome: 'Médico próximo fictício' });
  await fixture.consultation({ medico: near._id, inicio: dateAt(2) });
  await fixture.consultation({ inicio: dateAt(5) });
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'post', '/chat', { mensagem: 'minha consulta' });
  expect(response.status).toBe(201);
  expect(response.body.texto).toContain(near.nome);
});

test('API-H07 RN18 - pedido de medicamento recebe recusa', async () => {
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'post', '/chat', { mensagem: 'Qual medicamento posso tomar?' });
  expect(response.status).toBe(201);
  expect(response.body.texto).toMatch(/não posso/i);
});

test('API-H08 RN19 - notificação apresenta data no horário de Brasília', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/consultas', fixture.booking());
  expect(response.status).toBe(201);
  const patientToken = await fixture.login(fixture.patientUser);
  const notices = await fixture.call(patientToken, 'get', '/notificacoes');
  const notice = notices.body.find(item => item.consulta === response.body._id);
  const day = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' }).format(dateAt());
  expect(notice.mensagem).toContain(day);
  expect(notice.mensagem).toContain('10:00');
});
