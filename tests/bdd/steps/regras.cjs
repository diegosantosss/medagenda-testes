const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');
const { dateAt } = require('../../support/fixture.cjs');

const CANCEL_REASON = 'Imprevisto fictício para validar RN12';

function profileUser(fixture, profile) {
  const users = { PACIENTE: fixture.patientUser, SECRETARIA: fixture.secretary };
  assert.ok(users[profile], 'Perfil não previsto no cenário: ' + profile);
  return users[profile];
}

async function prepareClinical(world, status) {
  world.consultation = await world.fixture.consultation({ inicio: dateAt(0), status });
  world.token = await world.fixture.login(world.fixture.doctor);
  world.initialConsultation = await world.fixture.db.collection('consultas').findOne({ _id: world.consultation._id });
}

Given('um agendamento novo solicitado pelo perfil {string}', async function (profile) {
  this.token = await this.fixture.login(profileUser(this.fixture, profile));
});

When('esse perfil agenda com {int} minutos de antecedência', async function (minutes) {
  this.bookingData = this.fixture.booking({ inicio: new Date(Date.now() + minutes * 60000).toISOString() });
  this.response = await this.fixture.call(this.token, 'post', '/consultas', this.bookingData);
});

Then('o agendamento retorna {int} e existem {int} consultas do cenário', async function (code, count) {
  const stored = await this.fixture.db.collection('consultas').find({
    medico: this.fixture.doctor._id, paciente: this.fixture.patient._id
  }).toArray();
  assert.equal(this.response.status, code, JSON.stringify(this.response.body));
  assert.equal(stored.length, count);
  if (count) {
    assert.equal(stored[0].status, 'AGENDADA');
    assert.equal(stored[0].inicio.toISOString(), this.bookingData.inicio);
    assert.equal(String(stored[0]._id), this.response.body._id);
  }
});

Given('uma consulta própria para daqui a {int} minutos e o perfil {string}', async function (minutes, profile) {
  this.consultation = await this.fixture.consultation({ inicio: new Date(Date.now() + minutes * 60000) });
  this.token = await this.fixture.login(profileUser(this.fixture, profile));
  this.initialConsultation = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
});

Given('uma consulta de outro paciente para daqui a {int} minutos', async function (minutes) {
  this.consultation = await this.fixture.consultation({
    paciente: this.fixture.otherPatient._id, inicio: new Date(Date.now() + minutes * 60000)
  });
  this.token = await this.fixture.login(this.fixture.patientUser);
  this.initialConsultation = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
});

When('esse perfil solicita cancelar com motivo', async function () {
  this.response = await this.fixture.call(this.token, 'patch', '/consultas/' + this.consultation._id + '/cancelar', {
    motivo: CANCEL_REASON
  });
});

Then('o cancelamento retorna {int} e a situação fica {string}', async function (code, status) {
  const stored = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
  assert.equal(this.response.status, code, JSON.stringify(this.response.body));
  assert.equal(stored.status, status);
  if (code === 200) {
    assert.equal(stored.motivoCancelamento, CANCEL_REASON);
    assert.equal(this.response.body.status, status);
  } else {
    assert.deepEqual(stored, this.initialConsultation);
  }
});

Given('um atendimento de hoje do médico responsável', async function () {
  await prepareClinical(this, 'EM_ATENDIMENTO');
});

Given('uma consulta de hoje do médico responsável na situação {string}', async function (status) {
  await prepareClinical(this, status);
});

When('ele registra prontuário com {float} dias de atestado', async function (days) {
  this.clinicalData = { diagnostico: 'Diagnóstico fictício de validação', atestadoDias: days };
  this.response = await this.fixture.call(this.token, 'put', '/consultas/' + this.consultation._id + '/prontuario', this.clinicalData);
});

Then('a gravação responde {int} e o prontuário fica {string}', async function (code, effect) {
  const stored = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
  assert.equal(this.response.status, code, JSON.stringify(this.response.body));
  if (effect === 'salvo') {
    assert.equal(stored.prontuario.diagnostico, this.clinicalData.diagnostico);
    assert.equal(stored.prontuario.atestadoDias, this.clinicalData.atestadoDias);
    assert.equal(String(stored.prontuario.registradoPor), String(this.fixture.doctor._id));
    assert.equal(stored.status, 'EM_ATENDIMENTO');
  } else {
    assert.equal(effect, 'preservado');
    assert.deepEqual(stored, this.initialConsultation);
  }
});

When('ele registra uma prescrição fictícia com posologia', async function () {
  this.clinicalData = {
    diagnostico: 'Diagnóstico fictício de validação', atestadoDias: 1,
    prescricao: [{ medicamento: 'Item fictício A', posologia: 'Posologia fictícia para teste' }]
  };
  this.response = await this.fixture.call(this.token, 'put', '/consultas/' + this.consultation._id + '/prontuario', this.clinicalData);
});

Then('a prescrição e o autor são persistidos sem finalizar a consulta', async function () {
  assert.equal(this.response.status, 200, JSON.stringify(this.response.body));
  const stored = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
  assert.equal(stored.status, 'EM_ATENDIMENTO');
  assert.equal(String(stored.prontuario.registradoPor), String(this.fixture.doctor._id));
  assert.equal(stored.prontuario.prescricao.length, 1);
  assert.equal(stored.prontuario.prescricao[0].medicamento, this.clinicalData.prescricao[0].medicamento);
  assert.equal(stored.prontuario.prescricao[0].posologia, this.clinicalData.prescricao[0].posologia);
});
