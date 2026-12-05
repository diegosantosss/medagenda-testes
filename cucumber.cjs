module.exports = {
  default: {
    paths: ['tests/bdd/features/*.feature'],
    require: ['tests/bdd/steps/*.cjs'],
    format: ['progress', 'json:reports/bdd/cucumber.json', 'html:reports/bdd/cucumber.html'],
    parallel: 0
  }
};
