const fs = require('node:fs');
const path = require('node:path');

const apiFile = 'reports/api/jest.json';
const bddFile = 'reports/bdd/cucumber.json';
const summary = { generatedAt: new Date().toISOString(), api: null, bdd: null };

if (fs.existsSync(apiFile)) {
  const api = JSON.parse(fs.readFileSync(apiFile, 'utf8'));
  const cases = api.testResults.flatMap(file => file.assertionResults.map(result => ({
    title: result.fullName, status: result.status,
    requirements: [...new Set(result.fullName.match(/\b(?:RF|RNF|RN)\d{2}\b/g) || [])],
    durationMs: result.duration, failures: result.failureMessages
  })));
  summary.api = { total: api.numTotalTests, passed: api.numPassedTests,
    failed: api.numFailedTests, pending: api.numPendingTests, cases };
}

if (fs.existsSync(bddFile)) {
  const features = JSON.parse(fs.readFileSync(bddFile, 'utf8'));
  const scenarios = features.flatMap(feature => feature.elements.map(scenario => ({
    feature: feature.name, name: scenario.name,
    status: scenario.steps.some(step => step.result.status === 'failed') ? 'failed'
      : scenario.steps.every(step => step.result.status === 'passed') ? 'passed' : 'incomplete'
  })));
  summary.bdd = { total: scenarios.length, passed: scenarios.filter(item => item.status === 'passed').length,
    failed: scenarios.filter(item => item.status === 'failed').length, scenarios };
}

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync(path.join('reports', 'summary.json'), JSON.stringify(summary, null, 2));
const lines = ['# Execução de API e BDD', '', `Gerado em ${summary.generatedAt}`, ''];
if (summary.api) lines.push(`API: ${summary.api.total} casos, ${summary.api.passed} aprovados, ${summary.api.failed} reprovados e ${summary.api.pending} pendentes.`, '');
else lines.push('API sem relatório. A execução precisa ser investigada.', '');
if (summary.bdd) lines.push(`BDD: ${summary.bdd.total} cenários, ${summary.bdd.passed} aprovados e ${summary.bdd.failed} reprovados.`, '');
else lines.push('BDD sem relatório. A execução precisa ser investigada.', '');
lines.push('Os resultados desta execução cobrem API e BDD. A validação final também depende dos testes e evidências complementares da equipe.', '');
fs.writeFileSync('reports/summary.md', lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'));
console.log(lines.join('\n'));
