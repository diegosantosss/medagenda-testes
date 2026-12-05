const { dateAt, HOUR, DAY } = require('../support/fixture.cjs');

test('API-C01 RN07 RF05 - recepção agenda consulta futura com valor do médico', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/consultas', fixture.booking());
  expect(response.status).toBe(201);
  expect(response.body.status).toBe('AGENDADA');
  expect(response.body.valor).toBe(200);
  expect(response.body.paciente._id).toBe(String(fixture.patient._id));
});

test('API-C02 RN07 - recepção não agenda no passado', async () => {
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking({ inicio: dateAt(-1).toISOString() }))).status).toBe(422);
});

test('API-C03 RN07 - consulta que termina após o bloco da agenda é recusada', async () => {
  await fixture.db.collection('usuarios').updateOne({ _id: fixture.doctor._id }, {
    $set: { agenda: fixture.doctor.agenda.map(block => ({ ...block, inicio: '08:00', fim: '12:00' })) }
  });
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking({ inicio: dateAt(3, 11, 45).toISOString() }))).status).toBe(422);
});

test('API-C04 RN07 - sobreposição parcial retorna conflito', async () => {
  await fixture.consultation();
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking({ inicio: dateAt(3, 10, 15).toISOString() }))).status).toBe(409);
});

test('API-C05 RN07 - mesmo horário retorna conflito', async () => {
  await fixture.consultation();
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking())).status).toBe(409);
});

test('API-C06 RN07 - horário cancelado volta a ficar disponível', async () => {
  await fixture.consultation({ status: 'CANCELADA' });
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking())).status).toBe(201);
});

test.each([
  ['API-C07', 119, 422], ['API-C08', 121, 201]
])('%s RN08 - paciente agenda com %i minutos de antecedência', async (_, minutes, status) => {
  const token = await fixture.login(fixture.patientUser);
  const inicio = new Date(Date.now() + minutes * 60000).toISOString();
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking({ inicio }))).status).toBe(status);
});

test('API-C09 RN08 - recepção agenda com menos de duas horas', async () => {
  const token = await fixture.login(fixture.secretary);
  const inicio = new Date(Date.now() + 30 * 60000).toISOString();
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking({ inicio }))).status).toBe(201);
});

test.each([
  ['API-C10', 'AGENDADA'], ['API-C11', 'CONFIRMADA']
])('%s RN09 - três consultas futuras %s impedem a quarta', async (_, status) => {
  for (let day = 4; day <= 6; day++) await fixture.consultation({ inicio: dateAt(day), status });
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/consultas', fixture.booking())).status).toBe(422);
});

test.each([
  ['API-C12', 'REALIZADA', 29, 201], ['API-C13', 'REALIZADA', 30, 201],
  ['API-C14', 'REALIZADA', 31, 422], ['API-C15', 'CANCELADA', 10, 422], ['API-C16', 'AGENDADA', 10, 422]
])('%s RN10 - retorno após consulta %s há %i dias', async (_, status, days, expected) => {
  const inicio = dateAt(3);
  await fixture.consultation({ inicio: new Date(inicio.getTime() - days * DAY), status });
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/consultas', fixture.booking({ tipo: 'RETORNO' }));
  expect(response.status).toBe(expected);
  if (expected === 201) expect(response.body.valor).toBe(0);
});

test.each([
  ['API-C17', 23, 422], ['API-C18', 25, 200]
])('%s RN12 - cancelamento pelo paciente com %i horas de antecedência', async (_, hours, status) => {
  const consultation = await fixture.consultation({ inicio: new Date(Date.now() + hours * HOUR) });
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'patch', `/consultas/${consultation._id}/cancelar`, { motivo: 'Imprevisto fictício' });
  expect(response.status).toBe(status);
  const stored = await fixture.db.collection('consultas').findOne({ _id: consultation._id });
  expect(stored.status).toBe(status === 200 ? 'CANCELADA' : 'AGENDADA');
});

test('API-C19 RNF06 - requisições simultâneas não duplicam o agendamento', async () => {
  const token = await fixture.login(fixture.secretary);
  const data = fixture.booking();
  const responses = await Promise.all([
    fixture.call(token, 'post', '/consultas', data), fixture.call(token, 'post', '/consultas', data)
  ]);
  expect(responses.map(response => response.status).sort()).toEqual([201, 409]);
  expect(await fixture.db.collection('consultas').countDocuments({ medico: fixture.doctor._id, inicio: dateAt() })).toBe(1);
});

test('API-C20 RF04 - médicos inativos não aparecem na listagem', async () => {
  const inactive = await fixture.newUser('MEDICO', { ativo: false });
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'get', '/medicos');
  expect(response.status).toBe(200);
  const ids = response.body.map(item => item._id);
  expect(ids).toContain(String(fixture.doctor._id));
  expect(ids).not.toContain(String(inactive._id));
});

test('API-C21 RF04 RN07 - horários livres excluem consulta ativa e incluem cancelada', async () => {
  const busy = await fixture.consultation();
  const free = await fixture.consultation({ inicio: dateAt(3, 11), status: 'CANCELADA' });
  const token = await fixture.login(fixture.patientUser);
  const date = dateAt(3).toISOString().slice(0, 10);
  const response = await fixture.call(token, 'get', `/medicos/${fixture.doctor._id}/horarios?data=${date}`);
  expect(response.status).toBe(200);
  expect(response.body.horarios).not.toContain(busy.inicio.toISOString());
  expect(response.body.horarios).toContain(free.inicio.toISOString());
});
