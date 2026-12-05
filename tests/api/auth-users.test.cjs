const jwt = require('jsonwebtoken');
const { PASSWORD } = require('../support/fixture.cjs');

test('API-A01 RF01 RNF02 - login retorna token de oito horas sem senha ou hash', async () => {
  const response = await fixture.call(null, 'post', '/auth/login', {
    email: fixture.secretary.email, senha: PASSWORD
  });
  expect(response.status).toBe(200);
  expect(response.body.usuario).not.toHaveProperty('senhaHash');
  expect(response.body.usuario).not.toHaveProperty('senha');
  const payload = jwt.decode(response.body.token);
  expect(payload.exp - payload.iat).toBe(8 * 3600);
});

test.each([
  ['API-A02', {}, 400],
  ['API-A03', { email: 'inexistente@ficticio.test', senha: PASSWORD }, 401],
  ['API-A04', { email: 'admin@medagenda.dev', senha: 'incorreta' }, 401]
])('%s RF01 RNF01 - entrada de login %j retorna %i', async (_, data, status) => {
  const response = await fixture.call(null, 'post', '/auth/login', data);
  expect(response.status).toBe(status);
  expect(response.body.erro).toEqual(expect.any(String));
  expect(response.body).not.toHaveProperty('token');
});

test('API-A05 RN02 - login ignora maiúsculas e espaços no e-mail', async () => {
  const response = await fixture.call(null, 'post', '/auth/login', {
    email: ` ${fixture.secretary.email.toUpperCase()} `, senha: PASSWORD
  });
  expect(response.status).toBe(200);
  expect(response.body.usuario._id).toBe(String(fixture.secretary._id));
});

test('API-A06 RN04 - conta desativada não recebe token', async () => {
  const user = await fixture.newUser('SECRETARIA', { ativo: false });
  const response = await fixture.call(null, 'post', '/auth/login', { email: user.email, senha: PASSWORD });
  expect(response.status).toBe(401);
  expect(response.body).not.toHaveProperty('token');
});

test.each([
  ['API-A07', null], ['API-A08', 'token-invalido']
])('%s RNF01 - sessão ausente ou inválida retorna 401', async (_, token) => {
  expect((await fixture.call(token, 'get', '/perfil')).status).toBe(401);
});

test('API-A09 RNF02 - token expirado retorna 401', async () => {
  const token = jwt.sign({ sub: String(fixture.admin._id), perfil: 'ADMIN', nome: 'Teste' },
    'troque-este-segredo', { expiresIn: -1 });
  expect((await fixture.call(token, 'get', '/perfil')).status).toBe(401);
});

test('API-A10 RN01 - administrador cria conta de recepção com hash no banco', async () => {
  const data = fixture.userData();
  const response = await fixture.call(fixture.seedToken, 'post', '/usuarios', data);
  expect(response.status).toBe(201);
  expect(response.body).not.toHaveProperty('senhaHash');
  const user = await fixture.db.collection('usuarios').findOne({ email: data.email });
  expect(user.senhaHash).toMatch(/^\$2[aby]\$/);
  expect(user.senhaHash).not.toBe(PASSWORD);
});

test('API-A11 RN01 - criação de segundo administrador é recusada', async () => {
  const data = fixture.userData({ perfil: 'ADMIN' });
  const response = await fixture.call(fixture.seedToken, 'post', '/usuarios', data);
  expect(response.status).toBe(400);
  expect(await fixture.db.collection('usuarios').countDocuments({ email: data.email })).toBe(0);
});

test('API-A12 RN01 - não permite duas contas para a mesma ficha', async () => {
  const data = fixture.userData({ perfil: 'PACIENTE', pacienteId: String(fixture.patient._id) });
  expect((await fixture.call(fixture.seedToken, 'post', '/usuarios', data)).status).toBe(409);
});

test('API-A13 RN02 - e-mail repetido com maiúsculas retorna conflito', async () => {
  const data = fixture.userData({ email: fixture.secretary.email.toUpperCase() });
  expect((await fixture.call(fixture.seedToken, 'post', '/usuarios', data)).status).toBe(409);
});

test.each([
  ['API-A14', 'Abc1234', 400], ['API-A15', 'Abcd1234', 201],
  ['API-A16', 'abcd1234', 400], ['API-A17', 'ABCD1234', 400], ['API-A18', 'Abcdefgh', 400]
])('%s RN03 - senha %s na criação retorna %i', async (_, senha, status) => {
  const response = await fixture.call(fixture.seedToken, 'post', '/usuarios', fixture.userData({ senha }));
  expect(response.status).toBe(status);
});

test('API-A19 RN03 - troca de senha exige senha atual correta', async () => {
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'put', '/perfil/senha', { senhaAtual: 'errada', novaSenha: 'Outra@2026' });
  expect(response.status).toBe(400);
  expect((await fixture.call(null, 'post', '/auth/login', { email: fixture.secretary.email, senha: PASSWORD })).status).toBe(200);
});

test('API-A20 RN03 - troca de senha recusa senha fraca', async () => {
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'put', '/perfil/senha', { senhaAtual: PASSWORD, novaSenha: '123' })).status).toBe(400);
});

test('API-A21 RN03 - redefinição pelo administrador recusa senha fraca', async () => {
  expect((await fixture.call(fixture.seedToken, 'post', `/usuarios/${fixture.secretary._id}/senha`, { novaSenha: '123' })).status).toBe(400);
});

test('API-A22 RN04 - administrador não desativa a própria conta', async () => {
  const token = await fixture.login(fixture.admin);
  expect((await fixture.call(token, 'patch', `/usuarios/${fixture.admin._id}/ativo`, { ativo: false })).status).toBe(422);
  expect((await fixture.db.collection('usuarios').findOne({ _id: fixture.admin._id })).ativo).toBe(true);
});

test.each([
  ['API-A23', 'crm', 'invalido'], ['API-A24', 'valorConsulta', 0], ['API-A25', 'duracaoConsulta', 25]
])('%s RN06 - cadastro médico rejeita %s inválido', async (_, field, value) => {
  const data = fixture.userData({ perfil: 'MEDICO', crm: 'CRM/PB 54321', especialidade: 'Pediatria',
    valorConsulta: 200, duracaoConsulta: 30, agenda: fixture.doctor.agenda, [field]: value });
  expect((await fixture.call(fixture.seedToken, 'post', '/usuarios', data)).status).toBe(400);
});

test('API-A26 RF14 permissões - médico não altera o próprio valor da consulta', async () => {
  const token = await fixture.login(fixture.doctor);
  await fixture.call(token, 'put', '/perfil', { valorConsulta: 999 });
  const doctor = await fixture.db.collection('usuarios').findOne({ _id: fixture.doctor._id });
  expect(doctor.valorConsulta).toBe(200);
});

test('API-A27 RNF01 - identificador malformado retorna 404', async () => {
  const token = await fixture.login(fixture.secretary);
  expect((await fixture.call(token, 'get', '/consultas/invalido')).status).toBe(404);
});
