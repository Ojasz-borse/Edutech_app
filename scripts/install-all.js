const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const functionsDir = path.join(root, 'functions');

const dirs = [
  ...fs
    .readdirSync(functionsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '_shared')
    .map((d) => path.join(functionsDir, d.name)),
  path.join(root, 'appsail-games'),
];

for (const dir of dirs) {
  if (!fs.existsSync(path.join(dir, 'package.json'))) continue;
  console.log(`\nInstalling dependencies in ${path.relative(root, dir)}...`);
  execSync('npm install', { cwd: dir, stdio: 'inherit' });
}
