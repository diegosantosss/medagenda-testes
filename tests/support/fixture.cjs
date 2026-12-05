const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const HOUR = 3600000;
const DAY = 24 * HOUR;
const PASSWORD = 'Teste@2026';

function dateAt(days = 3, hour = 10, minute = 0) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const value = type => parts.find(part => part.type === type).value;
  const date = new Date(`${value('year')}-${value('month')}-${value('day')}T00:00:00-03:00`);
  return new Date(date.getTime() + days * DAY + hour * HOUR + minute * 60000);
}

function cpf() {
  const digits = Array.from(crypto.randomBytes(9), byte => byte % 10);
  for (const size of [9, 10]) {
    const sum = digits.reduce((total, digit, index) => total + digit * (size + 1 - index), 0);
    const remainder = (sum * 10) % 11;
    digits.push(remainder === 10 ? 0 : remainder);
  }
  return digits.join('');
}

function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key,
    /senha|token|authorization/i.test(key) ? '[omitido]' : redact(item)
  ]));
}

class Fixture {
  async open() {
    const mongo = process.env.TEST_MONGO_URL || 'mongodb://localhost:27017/medagenda_qa';
    const url = new URL(mongo);
    if (url.pathname !== '/medagenda_qa' || process.env.ALLOW_TEST_FIXTURES !== 'medagenda_qa') {
      throw new Error('Fixtures exigem banco medagenda_qa e ALLOW_TEST_FIXTURES=medagenda_qa.');
    }
    this.client = new MongoClient(mongo, { serverSelectionTimeoutMS: 10000 });
    try {
      await this.client.connect();
      this.db = this.client.db();
      this.id = crypto.randomUUID();
      this.users = [];
      this.patients = [];
      this.traffic = [];
      this.startedAt = new Date().toISOString();
      this.passwordHash = await bcrypt.hash(PASSWORD, 4);
      this.patient = await this.newPatient();
      this.otherPatient = await this.newPatient();
      this.admin = await this.newUser('ADMIN');
      this.secretary = await this.newUser('SECRETARIA');
      this.doctor = await this.newUser('MEDICO');
      this.otherDoctor = await this.newUser('MEDICO');
      this.patientUser = await this.newUser('PACIENTE', { paciente: this.patient._id });
      this.otherPatientUser = await this.newUser('PACIENTE', { paciente: this.otherPatient._id });
      const administrators = await this.db.collection('usuarios').find({ perfil: 'ADMIN' }).toArray();
      const seedAdmin = administrators.find(user => user.email === 'admin@medagenda.dev');
      if (!seedAdmin) throw new Error('Execute o seed no Compose antes dos testes.');
      const result = await this.call(null, 'post', '/auth/login', { email: seedAdmin.email, senha: 'Admin@2026' });
      if (result.status !== 200) throw new Error('Login da conta de instalação falhou.');
      this.seedToken = result.body.token;
      const marker = await this.call(this.seedToken, 'get', `/usuarios?perfil=MEDICO`);
      if (!marker.body.some(user => user._id === String(this.doctor._id))) {
        throw new Error('A API e as fixtures não estão conectadas ao mesmo banco de teste.');
      }
      return this;
    } catch (error) {
      await this.close('setup-failed');
      throw error;
    }
  }

  async newPatient(overrides = {}) {
    const patient = {
      _id: new ObjectId(), nome: `Paciente fictício ${this.id}`, cpf: cpf(),
      dataNascimento: new Date('1995-01-01T12:00:00Z'), telefone: '(83) 99999-9999',
      convenio: 'Particular', alergias: '', ...overrides
    };
    this.patients.push(patient._id);
    await this.db.collection('pacientes').insertOne(patient);
    return patient;
  }

  async newUser(perfil, overrides = {}) {
    const user = {
      _id: new ObjectId(), nome: `Usuário fictício ${perfil}`, email: `${crypto.randomUUID()}@${this.id}.test`,
      perfil, ativo: true, senhaHash: this.passwordHash, telefone: '(83) 99999-9999',
      crm: 'CRM/PB 12345', especialidade: 'Clínica Geral', valorConsulta: 200, duracaoConsulta: 30,
      agenda: Array.from({ length: 7 }, (_, diaSemana) => ({ diaSemana, inicio: '00:00', fim: '23:59' })),
      ...overrides
    };
    this.users.push(user._id);
    await this.db.collection('usuarios').insertOne(user);
    return user;
  }

  async login(user) {
    const response = await this.call(null, 'post', '/auth/login', { email: user.email, senha: PASSWORD });
    if (response.status !== 200 || !response.body.token) throw new Error(`Login de ${user.perfil}: HTTP ${response.status}`);
    return response.body.token;
  }

  async call(token, method, endpoint, body) {
    let operation = request(process.env.API_URL || 'http://localhost:3000')[method](`/api${endpoint}`);
    if (token) operation = operation.set('Authorization', `Bearer ${token}`);
    if (body !== undefined) operation = operation.send(body);
    const response = await operation.timeout({ response: 10000, deadline: 20000 });
    this.traffic.push({ at: new Date().toISOString(), method, endpoint, input: redact(body), status: response.status,
      output: response.type === 'application/pdf' ? '[PDF]' : redact(response.body) });
    return response;
  }

  async consultation(overrides = {}) {
    const inicio = overrides.inicio || dateAt();
    const consultation = {
      _id: new ObjectId(), paciente: this.patient._id, medico: this.doctor._id,
      inicio, fim: new Date(inicio.getTime() + 30 * 60000), status: 'AGENDADA', tipo: 'PRIMEIRA',
      valor: 200, convenio: 'Particular', criadaPor: this.secretary._id, lembreteEnviado: true,
      ...overrides
    };
    await this.db.collection('consultas').insertOne(consultation);
    return consultation;
  }

  booking(overrides = {}) {
    return { pacienteId: String(this.patient._id), medicoId: String(this.doctor._id),
      inicio: dateAt().toISOString(), tipo: 'PRIMEIRA', ...overrides };
  }

  userData(overrides = {}) {
    return { nome: 'Conta fictícia de teste', email: `${crypto.randomUUID()}@${this.id}.test`,
      senha: PASSWORD, perfil: 'SECRETARIA', ...overrides };
  }

  async close(label) {
    if (!this.client) return;
    try {
      if (this.id) {
        fs.mkdirSync('reports/http', { recursive: true });
        const filename = `${label.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}-${this.id}.json`;
        fs.writeFileSync(path.join('reports/http', filename), JSON.stringify({
          label, fixtureId: this.id, startedAt: this.startedAt, endedAt: new Date().toISOString(),
          timezone: 'America/Sao_Paulo', traffic: this.traffic
        }, null, 2));
        const extraUsers = await this.db.collection('usuarios').find({ email: { $regex: `@${this.id}\\.test$` } }).toArray();
        const ids = [...this.users, ...extraUsers.map(user => user._id)];
        await this.db.collection('consultas').deleteMany({ $or: [
          { medico: { $in: ids } }, { paciente: { $in: this.patients } }
        ] });
        await this.db.collection('notificacaos').deleteMany({ usuario: { $in: ids } });
        await this.db.collection('mensagemchats').deleteMany({ usuario: { $in: ids } });
        await this.db.collection('pacientes').deleteMany({ _id: { $in: this.patients } });
        await this.db.collection('usuarios').deleteMany({ _id: { $in: ids } });
        await this.db.collection('pacientes').deleteMany({ nome: `Paciente API ${this.id}` });
      }
    } finally {
      await this.client.close();
    }
  }
}

module.exports = { Fixture, dateAt, cpf, HOUR, DAY, PASSWORD };
