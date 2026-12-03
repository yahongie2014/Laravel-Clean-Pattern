#!/usr/bin/env node
/**
 * Audit Laravel controllers for direct Eloquent/DB calls that belong in a Repository.
 * Usage: node audit-controllers.js [path/to/app/Http/Controllers]
 */
const fs = require('fs');
const path = require('path');

const targetDir = process.argv[2] || path.join(process.cwd(), 'app', 'Http', 'Controllers');
if (!fs.existsSync(targetDir)) {
  console.error(`Directory not found: ${targetDir}`);
  process.exit(1);
}

const patterns = [
  { name: 'DB::transaction', regex: /\bDB::transaction\s*\(/ },
  { name: 'Model::query()', regex: /\b[A-Z][A-Za-z0-9_]*::query\s*\(/ },
  { name: 'Model::where()', regex: /\b[A-Z][A-Za-z0-9_]*::where\s*\(/ },
  { name: 'Model::find()', regex: /\b[A-Z][A-Za-z0-9_]*::find(?:OrFail)?\s*\(/ },
  { name: 'Model::create()', regex: /\b[A-Z][A-Za-z0-9_]*::create\s*\(/ },
  { name: 'Schema::hasTable()', regex: /\bSchema::hasTable\s*\(/ },
];

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.name.endsWith('.php')) out.push(p);
  }
  return out;
}

let findings = 0;
for (const file of walk(targetDir)) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const p of patterns) {
      if (p.regex.test(line)) {
        findings++;
        console.log(`${path.relative(process.cwd(), file)}:${idx + 1} [${p.name}] ${line.trim()}`);
      }
    }
  });
}

if (findings > 0) {
  console.log(`\nFound ${findings} direct persistence call(s) in controllers.`);
  process.exit(1);
}
console.log('OK: 0 direct persistence calls found in controllers.');
