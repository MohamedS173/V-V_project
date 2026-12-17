const path = require('path');
const { spawn, execFileSync } = require('child_process');

const TEST_PORT = process.env.TEST_PORT || '5055';
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function waitForHealth(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return true;
    } catch (_) {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Test server did not become healthy at ${url}/api/health within ${timeoutMs}ms`);
}

async function ensureTestServer({ resetDb = false } = {}) {
  if (resetDb) {
    execFileSync(process.execPath, [path.join(__dirname, '../../scripts/db-reset.js')], {
      stdio: 'ignore'
    });
  }

  // Reuse if already running from an earlier test file in the same Jest run
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (res.ok) {
      return { baseUrl: BASE_URL };
    }
  } catch (_) {
    // not running yet
  }

  const backendDir = path.join(__dirname, '../../backend');
  const child = spawn(process.execPath, ['server.js'], {
    cwd: backendDir,
    env: {
      ...process.env,
      PORT: TEST_PORT,
      DB_HOST: process.env.DB_HOST || '127.0.0.1',
      DB_USER: process.env.DB_USER || 'root',
      DB_PASSWORD: process.env.DB_PASSWORD || '',
      DB_NAME: process.env.DB_NAME || 'event_registration_test_db',
      JWT_SECRET: process.env.JWT_SECRET || 'test-jwt-secret-key',
      ADMIN_JWT_SECRET: process.env.ADMIN_JWT_SECRET || 'test-admin-jwt-secret-key',
      DEFAULT_ADMIN_ID: process.env.DEFAULT_ADMIN_ID || '30509251603574',
      DEFAULT_ADMIN_PASSWORD: process.env.DEFAULT_ADMIN_PASSWORD || '123456',
      OPENAI_API_KEY: '',
      AI_SERVICE_URL: 'http://127.0.0.1:59999' // unreachable mock port so no real Flask call
    },
    stdio: 'ignore',
    detached: false
  });

  process.env.__TEST_SERVER_PID = String(child.pid);
  await waitForHealth(BASE_URL);
  return { baseUrl: BASE_URL, pid: child.pid };
}

module.exports = {
  BASE_URL,
  TEST_PORT,
  ensureTestServer
};
