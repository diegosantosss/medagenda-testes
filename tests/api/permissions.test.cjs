const { dateAt } = require('../support/fixture.cjs');

const profiles = ['ADMIN', 'SECRETARIA', 'MEDICO', 'PACIENTE'];
const rules = [
  ['API-M01', 'listar contas', 'get', '/usuarios', ['ADMIN'], 200],
  ['API-M02', 'criar conta de paciente', 'post', '/usuarios', ['ADMIN'], 201],
  ['API-M03', 'editar conta', 'put', '/usuarios/:user', ['ADMIN'], 200],
  ['API-M04', 'ativar conta', 'patch', '/usuarios/:user/ativo', ['ADMIN'], 200],
  ['API-M05', 'redefinir senha', 'post', '/usuarios/:user/senha', ['ADMIN'], 204],
  ['API-M06', 'criar ficha', 'post', '/pacientes', ['ADMIN', 'SECRETARIA'], 201],
  ['API-M07', 'editar ficha', 'put', '/pacientes/:patient', ['ADMIN', 'SECRETARIA'], 200],
  ['API-M08', 'agendar consulta', 'post', '/consultas', ['ADMIN', 'SECRETARIA', 'PACIENTE'], 201],
  ['API-M09', 'confirmar consulta', 'patch', '/consultas/:consultation/confirmar', ['ADMIN', 'SECRETARIA'], 200],
  ['API-M10', 'registrar falta', 'patch', '/consultas/:consultation/falta', ['ADMIN', 'SECRETARIA'], 200],
  ['API-M11', 'cancelar consulta', 'patch', '/consultas/:consultation/cancelar', ['ADMIN', 'SECRETARIA', 'PACIENTE'], 200],
  ['API-M12', 'iniciar atendimento', 'patch', '/consultas/:consultation/iniciar', ['MEDICO'], 200],
  ['API-M13', 'registrar prontuário', 'put', '/consultas/:consultation/prontuario', ['MEDICO'], 200],
  ['API-M14', 'finalizar atendimento', 'patch', '/consultas/:consultation/finalizar', ['MEDICO'], 200],
  ['API-M15', 'baixar comprovante', 'get', '/consultas/:consultation/comprovante.pdf', ['ADMIN', 'MEDICO', 'PACIENTE'], 200],
  ['API-M16', 'relatório de consultas', 'get', '/relatorios/consultas?inicio=:date&fim=:date', ['ADMIN', 'SECRETARIA', 'MEDICO'], 200],
  ['API-M17', 'relatório financeiro', 'get', '/relatorios/financeiro?inicio=:date&fim=:date', ['ADMIN'], 200]
];

describe.each(profiles)('Matriz 3.1 - %s', profile => {
  test.each(rules)('%s %s', async (id, action, method, route, allowed, success) => {
    const actors = { ADMIN: fixture.admin, SECRETARIA: fixture.secretary, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
    const token = await fixture.login(actors[profile]);
    const target = await fixture.newUser('SECRETARIA');
    const freshPatient = await fixture.newPatient();
    let state = 'AGENDADA';
    if (id === 'API-M12') state = 'CONFIRMADA';
    if (id === 'API-M13' || id === 'API-M14') state = 'EM_ATENDIMENTO';
    const consultation = await fixture.consultation({
      inicio: id === 'API-M10' ? dateAt(-1) : id === 'API-M12' ? dateAt(0) : dateAt(4),
      status: state, prontuario: { diagnostico: 'Diagnóstico fictício' }
    });
    const today = dateAt(0).toISOString().slice(0, 10);
    const endpoint = route.replace(':user', target._id).replace(':patient', freshPatient._id)
      .replace(':consultation', consultation._id).replaceAll(':date', today);
    const bodies = {
      'API-M02': fixture.userData({ perfil: 'PACIENTE', pacienteId: String(freshPatient._id) }),
      'API-M03': { nome: 'Conta editada no teste' }, 'API-M04': { ativo: true },
      'API-M05': { novaSenha: 'Outra@2026' },
      'API-M06': { nome: `Paciente API ${fixture.id}`, cpf: require('../support/fixture.cjs').cpf(), dataNascimento: '1990-01-01' },
      'API-M07': { nome: 'Ficha editada no teste' }, 'API-M08': fixture.booking(),
      'API-M11': { motivo: 'Cancelamento fictício' }, 'API-M13': { diagnostico: 'Registro fictício' }
    };
    const response = await fixture.call(token, method, endpoint, bodies[id]);
    expect(response.status).toBe(allowed.includes(profile) ? success : 403);
    if (!allowed.includes(profile) && method !== 'get') {
      const stored = await fixture.db.collection('consultas').findOne({ _id: consultation._id });
      expect(stored.status).toBe(state);
    }
  });

  test('API-M18 RF10 RF11 RF13 RF14 - recursos comuns estão disponíveis ao perfil', async () => {
    const actors = { ADMIN: fixture.admin, SECRETARIA: fixture.secretary, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
    const token = await fixture.login(actors[profile]);
    for (const endpoint of ['/perfil', '/dashboard', '/notificacoes', '/chat']) {
      expect((await fixture.call(token, 'get', endpoint)).status).toBe(200);
    }
    expect((await fixture.call(token, 'put', '/perfil', { nome: 'Nome atualizado no teste', telefone: '(83) 99999-9999' })).status).toBe(200);
    expect((await fixture.call(token, 'post', '/chat', { mensagem: 'Como agendar uma consulta?' })).status).toBe(201);
  });

  test('API-M22 matriz 3.1 - perfil consulta a ficha autorizada', async () => {
    await fixture.consultation();
    const actors = { ADMIN: fixture.admin, SECRETARIA: fixture.secretary, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
    const token = await fixture.login(actors[profile]);
    const endpoint = profile === 'PACIENTE' ? '/pacientes/eu' : `/pacientes/${fixture.patient._id}`;
    const response = await fixture.call(token, 'get', endpoint);
    expect(response.status).toBe(200);
    expect(response.body._id).toBe(String(fixture.patient._id));
  });

  test('API-M23 matriz 3.1 - listagem de consultas respeita o perfil', async () => {
    const own = await fixture.consultation();
    const other = await fixture.consultation({ medico: fixture.otherDoctor._id, paciente: fixture.otherPatient._id });
    const actors = { ADMIN: fixture.admin, SECRETARIA: fixture.secretary, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
    const token = await fixture.login(actors[profile]);
    const response = await fixture.call(token, 'get', '/consultas');
    expect(response.status).toBe(200);
    const ids = response.body.map(item => item._id);
    expect(ids).toContain(String(own._id));
    if (profile === 'ADMIN' || profile === 'SECRETARIA') expect(ids).toContain(String(other._id));
    else expect(ids).not.toContain(String(other._id));
  });

  test.each(['receita', 'atestado'])('API-M24 RN14 matriz 3.1 - acesso a %s PDF', async document => {
    const consultation = await fixture.consultation({ status: 'REALIZADA', prontuario: {
      diagnostico: 'Diagnóstico fictício', prescricao: [{ medicamento: 'Item fictício', posologia: 'Somente teste' }], atestadoDias: 1
    } });
    const actors = { ADMIN: fixture.admin, SECRETARIA: fixture.secretary, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
    const token = await fixture.login(actors[profile]);
    const response = await fixture.call(token, 'get', `/consultas/${consultation._id}/${document}.pdf`);
    expect(response.status).toBe(profile === 'SECRETARIA' ? 403 : 200);
    if (profile !== 'SECRETARIA') expect(response.type).toBe('application/pdf');
  });
});

test.each(['ADMIN', 'MEDICO', 'PACIENTE'])('API-M25 matriz 3.1 - %s lê prontuário autorizado', async profile => {
  const consultation = await fixture.consultation({ status: 'REALIZADA', prontuario: { diagnostico: 'Diagnóstico fictício autorizado' } });
  const actors = { ADMIN: fixture.admin, MEDICO: fixture.doctor, PACIENTE: fixture.patientUser };
  const token = await fixture.login(actors[profile]);
  const response = await fixture.call(token, 'get', `/consultas/${consultation._id}`);
  expect(response.status).toBe(200);
  expect(response.body.prontuario.diagnostico).toBe('Diagnóstico fictício autorizado');
});

test('API-M19 RNF02 - recepção não lê o prontuário no detalhe da consulta', async () => {
  const consultation = await fixture.consultation({ status: 'REALIZADA', prontuario: { diagnostico: 'Dado sensível fictício' } });
  const token = await fixture.login(fixture.secretary);
  const response = await fixture.call(token, 'get', `/consultas/${consultation._id}`);
  expect(response.status).toBe(200);
  expect(response.body.prontuario).toBeFalsy();
});

test('API-M20 RNF02 - filtro pacienteId não permite consultar outra pessoa', async () => {
  const consultation = await fixture.consultation({ paciente: fixture.otherPatient._id });
  const token = await fixture.login(fixture.patientUser);
  const response = await fixture.call(token, 'get', `/consultas?pacienteId=${fixture.otherPatient._id}`);
  expect(response.status).toBe(200);
  expect(response.body.map(item => item._id)).not.toContain(String(consultation._id));
});

test('API-M21 matriz 3.1 - médico não lê consulta de outro médico', async () => {
  const consultation = await fixture.consultation();
  const token = await fixture.login(fixture.otherDoctor);
  expect((await fixture.call(token, 'get', `/consultas/${consultation._id}`)).status).toBe(403);
});
