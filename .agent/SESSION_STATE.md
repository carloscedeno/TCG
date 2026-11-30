# 🧠 SESSION STATE — TCG Hub

> Agente: leer al INICIO de cada sesión. Actualizar al FINAL antes de cerrar.
> Máximo 60 líneas. Si crece, comprimir.

---

## 📅 Última sesión: 2026-11-30 — Verificador de Listas / Moxfield (`/verificar-lista` en DEV) + Regla Cloudflare MCP
**Rama activa:** `dev` (NO promovida a `main` — esperando feedback del usuario antes de publicar en PROD)
**Estado:** Feature `/verificar-lista` desplegada y verificada en **DEV** (`https://dev.geekorium.pages.dev/verificar-lista`, Cloudflare Pages `1060a2e1` `success`, Supabase DEV `bqfkqnnostzaqueujdms` con migración `20261130000003` y `tcg-api` actualizado). PROD (`sxuotvogwvmxuvwbsscv` / `main`) intacto.
- **Verificador de Listas (`/verificar-lista`)**:
  - `frontend/src/utils/decklistParser.ts`: Lector 100% en navegador (`FileReader.readAsText()`) para `.txt`/`.csv` (máx. 512 KB, 250 cartas únicas, sanitización XSS/SQLi, sin subida de archivos al servidor).
  - `supabase/migrations/20261130000003_check_decklist_availability_rpc.sql`: RPC parametrizado `check_decklist_availability(p_card_names text[], p_game text)` en DEV.
  - `supabase/functions/tcg-api/index.ts`: Endpoint `/api/moxfield-deck` en DEV.
  - `frontend/src/pages/DecklistCheckerPage.tsx`: UI completa con selector de edición/idioma/foil, agregar individual/masivo al carrito y copia de faltantes.
- **Nueva Regla Permanente**:
  - Todo `git push` a `dev` o `main` requiere verificar `latest_stage.status === 'success'` vía `cloudflare_cloudflare` MCP antes de decirle "listo" al usuario.

## 📁 Zona Caliente (archivos tocados recientemente)
- `frontend/src/pages/DecklistCheckerPage.tsx` & `frontend/src/utils/decklistParser.ts` — Verificador de listas en DEV.
- `supabase/migrations/20261130000003_check_decklist_availability_rpc.sql` & `supabase/functions/tcg-api/index.ts` — Backend DEV.
- `.agent/rules/code_discipline_security.md`, `.agent/AGENTS.md`, `.agent/workflows/prehook.md`, `.agent/workflows/finalize.md` — Regla post-push Cloudflare MCP.

## ⏭️ Próxima acción recomendada
1. Esperar feedback del usuario tras probar `https://dev.geekorium.pages.dev/verificar-lista`.
2. Cuando el usuario apruebe publicar en PROD: aplicar `20261130000003_check_decklist_availability_rpc.sql` y desplegar `tcg-api` en PROD (`sxuotvogwvmxuvwbsscv`) antes de hacer merge `dev` → `main`.

## 🚫 Restricciones activas
- NO usar `npm` — solo `pnpm`
- NO modificar PROD ni hacer merge a `main` hasta recibir aprobación tras pruebas en DEV
- NO decir "listo" tras `git push` sin verificar Cloudflare Pages vía `cloudflare_cloudflare` MCP
- Entorno DEV: proyecto Supabase `bqfkqnnostzaqueujdms` (pooler `aws-1-us-west-2`)
- Entorno PROD: proyecto Supabase `sxuotvogwvmxuvwbsscv` (pooler `aws-0-us-west-2`)

## 🗺️ Knowledge Graph
- Graphify instalado: ✅ (`graphify-out/graph.json`, actualizado 2026-11-30)

## ✅ Features estables (no tocar sin razón)
- Flujo Tripartito E2E (`SortSwift ↔ Supabase PROD ↔ Odoo ERP` en `USD`)
- Batería de pruebas `/pruebame` (`run_tests.ps1`)
