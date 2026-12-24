import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

function run(label, args) {
  const child = isWin
    ? spawn('cmd.exe', ['/c', 'npm', ...args], {
        stdio: 'inherit',
        env: process.env,
      })
    : spawn('npm', args, {
        stdio: 'inherit',
        env: process.env,
      });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return child;
}

const api = run('api', ['run', 'dev', '--workspace=@classarena/api']);
const web = run('web', ['run', 'dev', '--workspace=@classarena/web']);

function shutdown() {
  api.kill('SIGINT');
  web.kill('SIGINT');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
