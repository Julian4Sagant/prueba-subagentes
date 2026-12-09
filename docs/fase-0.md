# Fase 0: preparar el repo para el disparo por eventos

Setup único para poder probar el flujo automático por GitHub Actions (ver
`AUTOMATIZACION.md` para el diseño y `ci/claude.yaml` para el workflow). Todo esto
pasa en GitHub; corre una sola vez.

## 1. El repo de prueba en GitHub

- Creá un repo (privado está bien) y subí ahí el proyecto de prueba (puede ser una
  copia de `prueba-agentes`).
- **Todo commiteado**: la nube clona el repo, así que lo que no está commiteado no
  existe para el action. Tiene que estar:
  - los 10 agentes en `.claude/agents/`;
  - `ORQUESTACION.md`, `CARRILES.md`, `APLICACION.md`, `AUTOMATIZACION.md`;
  - `openspec/config.yaml` con `schema: spec-driven-agentes` y `CLAUDE.md`;
  - las skills de OpenSpec en `.claude/skills/` (las que genera
    `openspec init --tools claude`).

## 2. Credenciales (elegí una)

- **Por API** (factura por uso): generá una key en console.anthropic.com.
- **Por suscripción**: en tu máquina corré `claude setup-token` y copiá el token.

## 3. Instalar la GitHub App de Claude

- Lo más simple: en una sesión local de Claude Code corré **`/install-github-app`**:
  instala la app en el repo, carga el secret y ofrece crear un workflow. Si crea uno
  por defecto, borralo — usamos el nuestro (`ci/claude.yaml`).
- Alternativa: instalar la app desde su página en GitHub, sobre el repo.

## 4. Cargar el secret

En el repo → **Settings → Secrets and variables → Actions → New repository secret**:

- `ANTHROPIC_API_KEY` = tu key, **o**
- `CLAUDE_CODE_OAUTH_TOKEN` = el token de `claude setup-token`.

> Si vas por suscripción, editá `ci/claude.yaml`: cambiá
> `anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}` por
> `claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}`.

## 5. Colocar el workflow

Copiá `ci/claude.yaml` a **`.github/workflows/claude.yaml`** del repo de prueba,
commiteá y pusheá. El workflow ya trae el paso que instala Node + OpenSpec en el
runner (el runner no los trae).

## 6. Probar (ya es la Fase 1)

Issues → **New issue**. Título libre; en el **cuerpo**:

```
/recorrida Al consultar un cliente, incluir el teléfono en la respuesta.
```

Al crear el issue se dispara el workflow. Mirá la pestaña **Actions** la corrida
"Flujo por eventos (prototipo)".

## Qué mirar (lo que valida la Fase 1)

1. **Permisos (riesgo nº1):** que el orquestador headless pueda hacer `git` y
   `gh pr create` con la `--allowedTools` del workflow, y que el hook
   `sin-escritura.js` del repo siga bloqueando a los subagentes.
2. Que corra **un solo paso** (el explorador), abra un PR con el gate y **pare**.
3. Que queden escritos `impacto.md` y `.orquestacion/<id>/estado.json` en la rama
   `change/<id>`.

Si algo de `git push` / `gh pr create` falla, ajustar la `--allowedTools` y volver a
probar: la doc del action no cubre eso, se valida acá. Después sigue la Fase 2
(encadenar los gates por comentarios `@claude` en el PR).
