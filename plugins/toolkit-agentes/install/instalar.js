#!/usr/bin/env node
// Instala los archivos de PROYECTO del toolkit de subagentes en un repo.
// Uso: node instalar.js [--proyecto <ruta>]   (default: el directorio actual)
//
// Los comandos (/recorrida, /pedido, /aplicar) vienen del plugin y son globales.
// Esto deja en el repo lo que tiene que vivir ahi: los 10 agentes (con su hook
// por-agente sin-escritura, que un plugin no puede aplicar), el hook,
// ORQUESTACION/CARRILES/APLICACION.md, el schema de OpenSpec, el check de alcance
// y el workflow de CI. Requiere que el proyecto ya use OpenSpec.

const fs = require('fs');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
}
function fail(msg) { console.error('ERROR: ' + msg); process.exit(1); }

const proyecto = path.resolve(arg('--proyecto', process.cwd()));
const payload = path.join(__dirname, 'payload');

if (!fs.existsSync(proyecto) || !fs.statSync(proyecto).isDirectory())
  fail('No existe el proyecto: ' + proyecto);
if (!fs.existsSync(path.join(proyecto, 'openspec')))
  fail('El proyecto no usa OpenSpec (no hay carpeta openspec/). Corre antes: openspec init --tools claude');

const mkdirp = (p) => fs.mkdirSync(p, { recursive: true });
const copyFile = (src, dst) => { mkdirp(path.dirname(dst)); fs.copyFileSync(src, dst); };
const copyMd = (srcDir, dstDir) => {
  mkdirp(dstDir);
  for (const f of fs.readdirSync(srcDir)) if (f.endsWith('.md')) copyFile(path.join(srcDir, f), path.join(dstDir, f));
};

const claude = path.join(proyecto, '.claude');

// Agentes y hook -> .claude/
copyMd(path.join(payload, 'agents'), path.join(claude, 'agents'));
for (const f of fs.readdirSync(path.join(payload, 'hooks')))
  copyFile(path.join(payload, 'hooks', f), path.join(claude, 'hooks', f));

// Guias de raiz
for (const doc of ['ORQUESTACION.md', 'CARRILES.md', 'APLICACION.md'])
  copyFile(path.join(payload, doc), path.join(proyecto, doc));

// Schema de OpenSpec (se fusiona con openspec/schemas si ya existe)
fs.cpSync(path.join(payload, 'schemas'), path.join(proyecto, 'openspec', 'schemas'), { recursive: true });

// Apply: check de alcance por agente + workflow de CI
copyFile(path.join(payload, 'scripts', 'check-agent-scope.py'), path.join(proyecto, 'scripts', 'check-agent-scope.py'));
copyFile(path.join(payload, 'ci', 'alcance-agentes.yml'), path.join(proyecto, '.github', 'workflows', 'alcance-agentes.yml'));

// openspec/config.yaml: asegurar el schema
const configPath = path.join(proyecto, 'openspec', 'config.yaml');
let configNota;
if (!fs.existsSync(configPath)) {
  copyFile(path.join(payload, 'config.yaml.ejemplo'), configPath);
  configNota = 'openspec/config.yaml no existia: deje uno de ejemplo (revisa el bloque context).';
} else {
  let txt = fs.readFileSync(configPath, 'utf8');
  if (/^schema:[ \t]*spec-driven-agentes[ \t]*$/m.test(txt)) {
    configNota = 'openspec/config.yaml ya usa el schema spec-driven-agentes.';
  } else if (/^schema:[^\n]*$/m.test(txt)) {
    fs.writeFileSync(configPath, txt.replace(/^schema:[^\n]*$/m, 'schema: spec-driven-agentes'));
    configNota = 'openspec/config.yaml: cambie la linea schema a spec-driven-agentes.';
  } else {
    fs.writeFileSync(configPath, 'schema: spec-driven-agentes\n' + txt);
    configNota = 'openspec/config.yaml: agregue schema: spec-driven-agentes al principio.';
  }
}

console.log('Toolkit instalado en ' + proyecto);
console.log('- .claude/agents/ (10 agentes, con su hook por-agente sin-escritura)');
console.log('- .claude/hooks/sin-escritura.js');
console.log('- ORQUESTACION.md, CARRILES.md, APLICACION.md (raiz)');
console.log('- openspec/schemas/spec-driven-agentes/');
console.log('- scripts/check-agent-scope.py y .github/workflows/alcance-agentes.yml');
console.log('- ' + configNota);
console.log('');
console.log('Pendiente a mano:');
console.log('- Revisa el bloque context de openspec/config.yaml (las convenciones de tu proyecto).');
console.log('- Suma a CLAUDE.md que la sesion principal siga ORQUESTACION.md para todo pedido nuevo.');
console.log('- Los comandos /recorrida, /pedido y /aplicar vienen del plugin (prefijo toolkit-agentes:); no se copian.');
