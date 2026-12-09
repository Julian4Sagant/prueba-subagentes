---
name: instalar-toolkit
description: Instala en el proyecto actual los archivos del toolkit de subagentes que tienen que vivir en el repo: los 10 agentes con su hook de proteccion de escritura, ORQUESTACION/CARRILES/APLICACION.md, el schema de OpenSpec, el check de alcance y el workflow de CI. Usar una vez por repo, despues de openspec init, para dejar un proyecto listo para el flujo. Tambien cuando el usuario dice "instalar el toolkit", "instalar-toolkit" o "dejar este repo listo para los subagentes".
---

Instalás los archivos del toolkit de subagentes en el proyecto actual.

El plugin ya trae, globales, los comandos `/recorrida`, `/pedido` y `/aplicar`. Lo
que falta son los archivos que tienen que vivir dentro del repo: los agentes (con
su hook por-agente `sin-escritura`, que un plugin no puede aplicar por su cuenta),
el hook, los tres docs de raiz, el schema de OpenSpec y el control de alcance de CI.
Eso es lo que deja esta skill.

## Antes de correr
- El proyecto tiene que usar OpenSpec. Si no existe la carpeta `openspec/`, pedile
  al usuario que corra primero `openspec init --tools claude`. El instalador frena
  solo si falta, no pasa nada si lo corres igual.
- Trabajás sobre el proyecto actual (el directorio de trabajo). Si el usuario queria
  otro repo, preguntale cual antes de seguir.

## Pasos
1. Corré el instalador. `${CLAUDE_PLUGIN_ROOT}` ya queda resuelto a la ruta real del
   plugin cuando se carga esta skill, asi que el comando lleva la ruta completa:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/install/instalar.js" --proyecto .
   ```

2. Mostrale al usuario la salida del script tal cual: lo que quedo instalado y la
   lista de "Pendiente a mano".
3. No edites vos `CLAUDE.md` ni el bloque `context` de `openspec/config.yaml`: son
   los pendientes que decide el usuario. Ofrecele hacerlos si quiere.

## Despues
Deciles que el repo queda listo para `/toolkit-agentes:recorrida <pedido>` (o
`/toolkit-agentes:pedido`, `/toolkit-agentes:aplicar`), y que revise los pendientes
antes de la primera corrida.
