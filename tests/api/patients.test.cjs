const { cpf, dateAt } = require('../support/fixture.cjs');

function data(overrides = {}) {
  return { nome: `Paciente API ${fixture.id}`, cpf: cpf(), dataNascimento: '1990-05-20',
    telefone: '(83) 99999-9999', ...overrides };
}

test.each([
  ['API-P01', 2, 400], ['API-P02', 3, 201], ['API-P03', 120, 201], ['API-P04', 121, 400]
])('%s RN05 - nome com %i caracteres retorna %i', async (_, length, status) => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/pacientes', data({ nome: 'A'.repeat(length) }));
  if (response.status === 201) fixture.patients.push(new (require('mongodb').ObjectId)(response.body._id));
  expect(response.status).toBe(status);
});

test('API-P05 RN05 - CPF com dígitos verificadores inválidos é recusado', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/pacientes', data({ cpf: '11111111111' }));
  expect(response.status).toBe(400);
});

test('API-P06 RN05 - CPF duplicado retorna 409 e mantém uma ficha', async () => {
  const token = await fixture.login(fixture.secretary);
  const formatted = fixture.patient.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  await fixture.db.collection('pacientes').updateOne({ _id: fixture.patient._id }, { $set: { cpf: formatted } });
  const response = await fixture.call(token, 'post', '/pacientes', data({ cpf: fixture.patient.cpf }));
  expect(response.status).toBe(409);
  expect(await fixture.db.collection('pacientes').countDocuments({ cpf: formatted })).toBe(1);
});

test('API-P07 RN05 - nascimento futuro é recusado', async () => {
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/pacientes', data({ dataNascimento: dateAt(1).toISOString() }))).status).toBe(400);
});

test('API-P08 RN05 - convênio omitido assume Particular', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'post', '/pacientes', data());
  expect(response.status).toBe(201);
  expect(response.body.convenio).toBe('Particular');
});

test('API-P09 RN05 - telefone malformado é recusado', async () => {
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'post', '/pacientes', data({ telefone: '123' }))).status).toBe(400);
});

test('API-P10 RF03 - busca por CPF encontra a ficha correta', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'get', `/pacientes?busca=${fixture.patient.cpf}`);
  expect(response.status).toBe(200);
  expect(response.body.map(patient => patient._id)).toContain(String(fixture.patient._id));
});
