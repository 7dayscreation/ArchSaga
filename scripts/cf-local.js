/**
 * Cross-platform helper for running local Cloudflare Wrangler commands
 * with persistence stored outside assets.directory to avoid file-watcher reload loops.
 */
const { spawn } = require('child_process');
const os = require('os');
const path = require('path');

const stateDir = path.join(os.tmpdir(), 'archsaga-cf-state');
const action = process.argv[2] || 'dev';

function runWrangler(wranglerArgs) {
  if (process.platform === 'win32') {
    const quoted = wranglerArgs.map((a) => (/\s/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a));
    return spawn('npx.cmd ' + quoted.join(' '), { stdio: 'inherit', shell: true });
  }
  return spawn('npx', wranglerArgs, { stdio: 'inherit' });
}

let args;
if (action === 'dev') {
  args = ['wrangler', 'dev', '--local', '--persist-to', stateDir, '--port', '8787'];
} else if (action === 'migrate') {
  args = ['wrangler', 'd1', 'migrations', 'apply', 'archsaga-db', '--local', '--persist-to', stateDir];
} else if (action === 'tables') {
  args = [
    'wrangler', 'd1', 'execute', 'archsaga-db', '--local', '--persist-to', stateDir,
    '--command', "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name;"
  ];
} else {
  console.error('Unknown action:', action);
  process.exit(1);
}

const child = runWrangler(args);

child.on('exit', (code) => process.exit(code || 0));
