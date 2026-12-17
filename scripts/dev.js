const { spawn } = require('node:child_process');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function startProcess(name, command, args, cwd, colorCode) {
  const proc = spawn(command, args, {
    cwd,
    shell: isWin,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m`;

  proc.stdout.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      console.log(`${prefix} ${line}`);
    }
  });

  proc.stderr.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      console.error(`${prefix} ${line}`);
    }
  });

  proc.on('exit', (code) => {
    console.log(`${prefix} exited with code ${code}`);
  });

  return proc;
}

const backend = startProcess('BACKEND', 'node', ['server.js'], path.join(rootDir, 'backend'), '36');
const frontend = startProcess('FRONTEND', 'npm', ['run', 'dev'], path.join(rootDir, 'frontend'), '35');

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
