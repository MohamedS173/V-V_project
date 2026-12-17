/**
 * Cross-platform clean-clone setup script.
 * Runs `npm ci` at repository root and in `backend/` without shell metacharacter issues
 * (safe on Windows paths containing `&` such as `V&V`).
 */
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');

function runNpmCi(cwd, label) {
  console.log(`[setup] Installing ${label} dependencies (npm ci)...`);
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, 'ci'], { cwd, stdio: 'inherit' })
    : spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci'], {
        cwd,
        stdio: 'inherit',
        shell: process.platform === 'win32'
      });

  if (result.status !== 0) {
    console.error(`[setup] Failed to install ${label} dependencies (exit ${result.status}).`);
    process.exit(result.status || 1);
  }
}

runNpmCi(ROOT_DIR, 'root');
runNpmCi(BACKEND_DIR, 'backend');
console.log('[setup] All root and backend dependencies installed successfully.');
