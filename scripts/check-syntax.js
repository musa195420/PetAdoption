const { readdirSync } = require('node:fs');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
function check(dir) {
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.tools'].includes(file.name)) continue;
    const name = join(dir, file.name);
    if (file.isDirectory()) check(name);
    else if (name.endsWith('.js')) {
      const result = spawnSync(process.execPath, ['--check', name], { stdio: 'inherit' });
      if (result.status) process.exit(result.status);
    }
  }
}
check('.');
