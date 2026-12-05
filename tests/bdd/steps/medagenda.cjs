const assert = require('node:assert/strict');
const { Before, After, Given, When, Then, setDefaultTimeout } = require('@cucumber/cucumber');
const { Fixture, HOUR } = require('../../support/fixture.cjs');

setDefaultTimeout(30000);

Before(async function () {
  this.fixture = await new Fixture().open();
});

After(async function ({ pickle }) {
  if (this.fixture) await this.fixture.close(pickle.name);
});

Given('um paciente fictício sem consultas futuras', async function () {
  this.token = await this.fixture.login(this.fixture.patientUser);
});

When('ele solicita uma consulta com {int} minutos de antecedência', async function (minutes) {
  this.response = await this.fixture.call(this.token, 'post', '/consultas', this.fixture.booking({
    inicio: new Date(Date.now() + minutes * 60000).toISOString()
  }));
});

Then('a API responde com o código {int}', function (code) {
  assert.equal(this.response.status, code, JSON.stringify(this.response.body));
});

Given('uma consulta fictícia que começa em {int} horas', async function (hours) {
  this.consultation = await this.fixture.consultation({ inicio: new Date(Date.now() + hours * HOUR) });
  this.token = await this.fixture.login(this.fixture.patientUser);
});

When('o paciente solicita seu cancelamento', async function () {
  this.response = await this.fixture.call(this.token, 'patch', `/consultas/${this.consultation._id}/cancelar`, { motivo: 'Imprevisto fictício' });
});

Then('a consulta permanece agendada', async function () {
  const stored = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
  assert.equal(stored.status, 'AGENDADA');
});

Given('uma consulta fictícia em atendimento com o primeiro médico', async function () {
  this.consultation = await this.fixture.consultation({ status: 'EM_ATENDIMENTO' });
});

When('outro médico tenta registrar seu prontuário', async function () {
  this.token = await this.fixture.login(this.fixture.otherDoctor);
  this.response = await this.fixture.call(this.token, 'put', `/consultas/${this.consultation._id}/prontuario`, {
    diagnostico: 'Registro fictício indevido'
  });
});

Then('o prontuário permanece sem alteração', async function () {
  const stored = await this.fixture.db.collection('consultas').findOne({ _id: this.consultation._id });
  assert.equal(stored.prontuario, undefined);
});
