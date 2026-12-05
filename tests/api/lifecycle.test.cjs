const { dateAt } = require('../support/fixture.cjs');

test('API-L01 RN11 - médico realiza consulta confirmada de hoje com diagnóstico', async () => {
  const consultation = await fixture.consultation({ inicio: dateAt(0), status: 'CONFIRMADA' });
  const token = await fixture.login(fixture.doctor);
  const endpoint = `/consultas/${consultation._id}`;
  expect((await fixture.call(token, 'patch', `${endpoint}/iniciar`)).status).toBe(200);
  expect((await fixture.call(token, 'put', `${endpoint}/prontuario`, { diagnostico: 'Diagnóstico fictício de teste' })).status).toBe(200);
  const result = await fixture.call(token, 'patch', `${endpoint}/finalizar`);
  expect(result.status).toBe(200);
  expect(result.body.status).toBe('REALIZADA');
});

test('API-L02 RN11 - médico não inicia consulta confirmada de outro dia', async () => {
  const consultation = await fixture.consultation({ status: 'CONFIRMADA' });
  const token = await fixture.login(fixture.doctor);
  expect((await fixture.call(token, 'patch', `/consultas/${consultation._id}/iniciar`)).status).toBe(422);
});

test('API-L03 RN11 - consulta agendada não pula confirmação', async () => {
  const consultation = await fixture.consultation({ inicio: dateAt(0) });
  const token = await fixture.login(fixture.doctor);
  expect((await fixture.call(token, 'patch', `/consultas/${consultation._id}/iniciar`)).status).toBe(422);
});

test('API-L04 RN11 - finalizar exige diagnóstico', async () => {
  const consultation = await fixture.consultation({ status: 'EM_ATENDIMENTO' });
  const token = await fixture.login(fixture.doctor);
  expect((await fixture.call(token, 'patch', `/consultas/${consultation._id}/finalizar`)).status).toBe(422);
});

test.each(['REALIZADA', 'CANCELADA', 'FALTOU'])('API-L05 RN11 - estado final %s não aceita cancelamento', async status => {
  const consultation = await fixture.consultation({ status });
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'patch', `/consultas/${consultation._id}/cancelar`, { motivo: 'Teste' })).status).toBe(422);
  expect((await fixture.db.collection('consultas').findOne({ _id: consultation._id })).status).toBe(status);
});

test('API-L06 RN11 - falta só pode ser registrada depois do horário', async () => {
  const consultation = await fixture.consultation();
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'patch', `/consultas/${consultation._id}/falta`)).status).toBe(422);
});

test.each([
  ['API-L07', -1, 400], ['API-L08', 0, 200], ['API-L09', 15, 200],
  ['API-L10', 16, 400], ['API-L11', 1.5, 400]
])('%s RN13 - atestado de %s dias retorna %i', async (_, atestadoDias, status) => {
  const consultation = await fixture.consultation({ status: 'EM_ATENDIMENTO' });
  const token = await fixture.login(fixture.doctor);
  expect((await fixture.call(token, 'put', `/consultas/${consultation._id}/prontuario`, {
    diagnostico: 'Registro fictício', atestadoDias
  })).status).toBe(status);
});

test('API-L12 RN13 - outro médico não altera o prontuário', async () => {
  const consultation = await fixture.consultation({ status: 'EM_ATENDIMENTO' });
  const token = await fixture.login(fixture.otherDoctor);
  expect((await fixture.call(token, 'put', `/consultas/${consultation._id}/prontuario`, { diagnostico: 'Alteração indevida de teste' })).status).toBe(403);
  expect((await fixture.db.collection('consultas').findOne({ _id: consultation._id })).prontuario).toBeUndefined();
});

test('API-L13 RN14 - receita não é emitida antes da realização', async () => {
  const consultation = await fixture.consultation();
  const token = await fixture.login(fixture.patientUser);
  expect((await fixture.call(token, 'get', `/consultas/${consultation._id}/receita.pdf`)).status).toBe(422);
});

test('API-L14 RN14 - consulta realizada sem prescrição não emite receita', async () => {
  const consultation = await fixture.consultation({ status: 'REALIZADA', prontuario: { diagnostico: 'Teste', prescricao: [] } });
  const token = await fixture.login(fixture.patientUser);
  expect((await fixture.call(token, 'get', `/consultas/${consultation._id}/receita.pdf`)).status).toBe(404);
});

test('API-L15 RN14 - comprovante de consulta agendada é um PDF', async () => {
  const consultation = await fixture.consultation();
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'get', `/consultas/${consultation._id}/comprovante.pdf`);
  expect(response.status).toBe(200);
  expect(response.type).toBe('application/pdf');
  expect(response.body.subarray(0, 5).toString()).toBe('%PDF-');
});
