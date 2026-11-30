const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const test = require('node:test');

test('serves the exercise and its grading artifact', { timeout: 10000 }, async () => {
  const child = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: '0' } });
  try {
    const [output] = await once(child.stdout, 'data');
    const port = Number(/Node\.js listening on port (\d+)/.exec(String(output))?.[1]);
    assert.ok(port > 0);
    const base = `http://127.0.0.1:${port}`;
    assert.equal((await fetch(base)).status, 200);
    const packageResponse = await fetch(base + '/_api/package.json');
    assert.equal(packageResponse.status, 200);
    assert.equal((await packageResponse.json()).name, 'fcc-learn-npm-package-json');
    assert.equal((await fetch(base + '/unknown')).status, 404);
  } finally {
    child.kill();
  }
});
