# toolkit-agentes (plugin de Claude Code)

Flujo de subagentes sobre OpenSpec: del pedido al change listo para merge, con
carriles, gates humanos y proteccion de escritura por agente. Es el mismo toolkit
que antes se copiaba con `install.ps1`, empaquetado como plugin.

## Que trae

**Global (lo instala el plugin, en cualquier repo):**
- Comandos `/toolkit-agentes:recorrida`, `/toolkit-agentes:pedido`, `/toolkit-agentes:aplicar`.
- La skill `instalar-toolkit`, que deja un repo listo.

**Por repo (lo deja la skill `instalar-toolkit`):**
- Los 10 agentes en `.claude/agents/`, con su hook `sin-escritura` por agente.
- El hook `.claude/hooks/sin-escritura.js`.
- `ORQUESTACION.md`, `CARRILES.md`, `APLICACION.md` en la raiz.
- El schema `openspec/schemas/spec-driven-agentes/`.
- `scripts/check-agent-scope.py` y `.github/workflows/alcance-agentes.yml` (control de alcance en cada PR).

### Por que los agentes van por repo y no en el plugin

Claude Code **ignora el campo `hooks` del frontmatter de los agentes que vienen en un
plugin** (por seguridad). Como la proteccion de escritura (`sin-escritura`) esta
declarada por agente —read-only en los de planificacion, `--permitir-commit` en los
de apply—, meter los agentes en el plugin la apagaria. Por eso el plugin trae los
comandos globales y la skill `instalar-toolkit` deja los agentes (con su hook intacto)
en cada repo.

## Instalar el plugin (una vez por persona)

En una sesion de Claude Code:

```
/plugin marketplace add Julian4Sagant/prueba-subagentes
/plugin install toolkit-agentes@toolkit-agentes-marketplace
```

O en una terminal:

```
claude plugin marketplace add Julian4Sagant/prueba-subagentes
claude plugin install toolkit-agentes@toolkit-agentes-marketplace
```

En Claude Code 2.1.275 o posterior tambien sirve, en un paso:

```
/plugin install toolkit-agentes --marketplace Julian4Sagant/prueba-subagentes
```

## Dejar un repo listo (una vez por proyecto)

1. Asegurate de que el proyecto use OpenSpec:
   ```
   openspec init --tools claude
   ```
2. Invoca la skill `instalar-toolkit` (pedila por su nombre, por ejemplo
   "instala el toolkit en este repo"). Corre el instalador y deja los archivos de repo.
3. Revisa los pendientes que reporta:
   - el bloque `context` de `openspec/config.yaml` (las convenciones de tu proyecto);
   - sumar a `CLAUDE.md` que la sesion principal siga `ORQUESTACION.md` para todo pedido nuevo.

Despues, el repo queda listo para `/toolkit-agentes:recorrida <pedido>`
(o `pedido` / `aplicar`).

## Notas

- `author` y `owner` dicen "Equipo": cambialos antes de distribuir.
- Este plugin vive dentro del repo `prueba-subagentes`, que hace de marketplace. Si
  mas adelante lo queres como repo propio, mové `plugins/toolkit-agentes/` y
  `.claude-plugin/marketplace.json` a un repo nuevo y actualiza el `source`.
- El instalador (`install/instalar.js`) es Node, cross-platform: reemplaza a `install.ps1`.
