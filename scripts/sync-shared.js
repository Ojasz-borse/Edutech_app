/**
 * Copies functions/_shared into each Catalyst function directory before `catalyst deploy`.
 * Zoho Catalyst packages each function folder independently, so relative `../_shared`
 * imports would otherwise fail in the cloud runtime.
 */
const fs = require('fs');
const path = require('path');

const functionsDir = path.join(__dirname, '..', 'functions');
const sharedSrc = path.join(functionsDir, '_shared');

const targets = fs
  .readdirSync(functionsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== '_shared')
  .map((d) => d.name);

for (const fnName of targets) {
  const dest = path.join(functionsDir, fnName, '_shared');
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(sharedSrc, dest, { recursive: true });
  console.log(`Synced _shared -> functions/${fnName}/_shared`);
}
