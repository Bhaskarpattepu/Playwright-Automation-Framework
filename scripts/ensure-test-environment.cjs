require('dotenv/config');

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const waitScript = path.join(__dirname, 'wait-for-parabank.cjs');

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    return { ok: false, reason: result.error.message };
  }
  if (result.status !== 0) {
    return {
      ok: false,
      reason: result.status === null ? 'Process was terminated.' : `Exited with code ${result.status}.`,
    };
  }
  return { ok: true };
}

function ensureTestEnvironment() {
  const target = (process.env.TEST_ENV || 'local').trim().toLowerCase();
  if (target !== 'local') {
    return;
  }

  const compose = run('docker', ['compose', 'up', '-d']);
  let localFailure = compose.ok ? '' : `docker compose up ${compose.reason}`;

  if (compose.ok) {
    const readiness = run(process.execPath, [waitScript]);
    if (!readiness.ok) {
      localFailure = `local readiness check ${readiness.reason}`;
    }
  }

  if (!localFailure) {
    process.env.TEST_ENV = 'local';
    return;
  }

  const uiBaseUrl = process.env.FALLBACK_UI_BASE_URL?.trim();
  const apiBaseUrl = process.env.FALLBACK_API_BASE_URL?.trim();
  if (!uiBaseUrl || !apiBaseUrl) {
    throw new Error(
      `Local ParaBank is unavailable (${localFailure}). Set both FALLBACK_UI_BASE_URL and FALLBACK_API_BASE_URL to enable remote fallback.`,
    );
  }

  process.env.TEST_ENV = 'remote';
  process.env.UI_BASE_URL = uiBaseUrl;
  process.env.API_BASE_URL = apiBaseUrl;
  console.warn(
    `Local ParaBank is unavailable (${localFailure}). Falling back to configured remote target ${uiBaseUrl}.`,
  );
}

module.exports = { ensureTestEnvironment };
