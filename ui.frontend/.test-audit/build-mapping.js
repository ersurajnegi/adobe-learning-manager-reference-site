'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = '/Users/sunegi/Desktop/Adobe/adobe-learning-manager-components/ui.frontend';
const SRC = path.join(ROOT, 'src');
const TESTS = path.join(SRC, 'tests');
const ALM = path.join(SRC, 'almLib');

const alias = {
  '@almLib/': path.join(ALM) + '/',
  '@components/': path.join(ALM, 'components') + '/',
  '@hooks/': path.join(ALM, 'hooks') + '/',
  '@hooks': path.join(ALM, 'hooks/index'),
  '@utils/': path.join(ALM, 'utils') + '/',
  '@models/': path.join(ALM, 'models') + '/',
  '@models': path.join(ALM, 'models/index'),
  '@almStore/': path.join(ALM, 'store') + '/',
  '@contextProviders/': path.join(ALM, 'contextProviders') + '/',
  '@common/': path.join(ALM, 'common') + '/',
  '@styles/': path.join(ALM, 'styles') + '/',
};

function listSpecs() {
  return cp.execSync(
    `find "${TESTS}" -type f \\( -name '*.test.ts' -o -name '*.test.tsx' -o -name '*.spec.ts' -o -name '*.spec.tsx' -o -name '*.test.js' -o -name '*.spec.js' \\)`
  ).toString().trim().split('\n').filter(Boolean).sort();
}

function resolveSpecifier(spec, fromFile) {
  if (spec.startsWith('.')) {
    const abs = path.resolve(path.dirname(fromFile), spec);
    if (abs.startsWith(ALM)) return abs;
    return null;
  }
  for (const k of Object.keys(alias)) {
    if (k.endsWith('/')) { if (spec.startsWith(k)) return alias[k] + spec.slice(k.length); }
    else { if (spec === k) return alias[k]; }
  }
  return null;
}

function areaOf(abs) {
  const rel = path.relative(ALM, abs);
  const parts = rel.split('/');
  const top = parts[0];
  if (['components', 'hooks', 'contextProviders', 'commerce'].includes(top))
    return parts.length > 1 ? `almLib/${top}/${parts[1]}` : `almLib/${top}`;
  if (top === 'store') return parts.length > 1 ? `almLib/store/${parts[1]}` : 'almLib/store';
  return `almLib/${top}`;
}

// area derived from spec's own location under tests/
function dirAreaOf(specAbs) {
  const rel = path.relative(TESTS, specAbs); // e.g components/ALMBackButton/ALMBackButton.test.tsx
  const p = rel.split('/');
  const top = p[0];
  const map = { components: 'components', hooks: 'hooks', store: 'store', contextProviders: 'contextProviders', common: 'common', utils: 'utils', util: 'utils' };
  if (!map[top]) return `tests/${top}`; // e.g test-plans
  const mtop = map[top];
  if (['components', 'hooks', 'contextProviders'].includes(mtop) && p.length > 2) return `almLib/${mtop}/${p[1]}`;
  if (mtop === 'store' && p.length > 2) return `almLib/store/${p[1]}`;
  return `almLib/${mtop}`;
}

const importRe = /(?:import[^'"]*?from\s*|require\s*\(\s*|jest\.mock\(\s*|import\s*\(\s*)['"]([^'"]+)['"]/g;

const specs = listSpecs();
const rows = [];
for (const f of specs) {
  const src = fs.readFileSync(f, 'utf8');
  const base = path.basename(f).replace(/\.(test|spec)\.(tsx?|jsx?)$/, '');
  const areaCount = {};
  const prodImports = [];
  let m; importRe.lastIndex = 0;
  while ((m = importRe.exec(src))) {
    const abs = resolveSpecifier(m[1], f);
    if (!abs) continue;
    prodImports.push(abs);
    const a = areaOf(abs);
    areaCount[a] = (areaCount[a] || 0) + 1;
  }
  // subject under test: imported prod module whose basename == spec base
  let sut = prodImports.find((a) => path.basename(a) === base);
  const sutArea = sut ? areaOf(sut) : null;
  const dirArea = dirAreaOf(f);
  const sorted = Object.entries(areaCount).sort((a, b) => b[1] - a[1]);
  const importArea = sorted.length ? sorted[0][0] : null;
  // primary priority: sut > dir (if it maps to real almLib area) > importArea
  let primary = sutArea || (dirArea.startsWith('almLib/') ? dirArea : null) || importArea || '(NONE)';
  rows.push({ file: path.relative(SRC, f), base, primary, sutArea, dirArea, importArea,
    diverge: sutArea && dirArea.startsWith('almLib/') && sutArea !== dirArea });
}

const groups = {};
for (const r of rows) (groups[r.primary] = groups[r.primary] || []).push(r);
const areaNames = Object.keys(groups).sort();

console.log('TOTAL SPECS:', rows.length, '| GROUPS:', areaNames.length);
console.log('\n=== GROUP SIZES (primary area) ===');
for (const a of areaNames) console.log(String(groups[a].length).padStart(3), a);

const noSut = rows.filter(r => !r.sutArea);
console.log('\n=== SPECS WITH NO NAME-MATCHED SUT MODULE:', noSut.length, '===');
const div = rows.filter(r => r.diverge);
console.log('=== SPECS WHERE sutArea != dirArea:', div.length, '===');
for (const r of div) console.log('  ', r.file, '| sut=', r.sutArea, '| dir=', r.dirArea);

fs.writeFileSync(path.join(__dirname, 'mapping2.json'), JSON.stringify({ groups, rows }, null, 2));
