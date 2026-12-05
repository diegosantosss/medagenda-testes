const { Fixture } = require('./fixture.cjs');

beforeEach(async () => {
  global.fixture = await new Fixture().open();
});

afterEach(async () => {
  if (global.fixture) await global.fixture.close(expect.getState().currentTestName);
  global.fixture = undefined;
});
