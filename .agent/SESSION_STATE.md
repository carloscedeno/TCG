# 🧠 SESSION STATE — TCG Hub

> Agente: leer al INICIO de cada sesión. Actualizar al FINAL antes de cerrar.
> Máximo 60 líneas. Si crece, comprimir.

---

## 📅 Última sesión: 2026-12-01 — Lupita en Gestión de Órdenes en PROD + Sincronización Total `dev` ↔ `main`
**Rama activa:** `dev` (100% sincronizada con `main` en código, DB y Edge Functions)
**Estado:** `dev` y `main` (PROD) idénticos y verificados en Cloudflare Pages y Supabase.
- **Lupita de Inspección en Gestión de Órdenes (`/admin/orders`)**:
  - `frontend/src/pages/Admin/OrdersPage.tsx`: Eliminada la restricción `isDev` en el botón de lupita sobre cada ítem de la orden y en el `CardModal` in-page para que funcione tanto en `dev` como en producción (`geekorium.shop/admin/orders`).
- **Promoción completa de `dev` → `main` (PROD `sxuotvogwvmxuvwbsscv`)**:
  - Aplicada migración `20261130000003_check_decklist_availability_rpc.sql` (`check_decklist_availability`) en Supabase PROD y validada con inventario real.
  - Verificada paridad exacta (`ezbr_sha256`) de `tcg-api` (`v62` PROD / `v23` DEV) incluyendo `/api/moxfield-deck`.
  - Promovidos a `main`: `/verificar-lista` (`DecklistCheckerPage.tsx`, `decklistParser.ts`), mejoras de favicon/SEO (`useSeoMeta.ts`), y Light Mode en modales.

## 📁 Zona Caliente (archivos tocados recientemente)
- `frontend/src/pages/Admin/OrdersPage.tsx` — Lupita e inspección `CardModal` habilitados en PROD.
- `frontend/src/pages/DecklistCheckerPage.tsx` & `frontend/src/utils/decklistParser.ts` — Verificador de listas en DEV y PROD.
- `supabase/migrations/20261130000003_check_decklist_availability_rpc.sql` — Aplicado en DEV y PROD.

## ⏭️ Próxima acción recomendada
1. Monitorear uso en producción de `/verificar-lista` y la inspección rápida con lupita en `/admin/orders`.

## 🚫 Restricciones activas
- NO usar `npm` — solo `pnpm`
- NO decir "listo" tras `git push` sin verificar Cloudflare Pages vía `cloudflare_cloudflare` MCP
- Entorno DEV: proyecto Supabase `bqfkqnnostzaqueujdms` (pooler `aws-1-us-west-2`)
- Entorno PROD: proyecto Supabase `sxuotvogwvmxuvwbsscv` (pooler `aws-0-us-west-2`)

## 🗺️ Knowledge Graph
- Graphify instalado: ✅ (`graphify-out/graph.json`, actualizado 2026-12-01)

## ✅ Features estables (no tocar sin razón)
- Flujo Tripartito E2E (`SortSwift ↔ Supabase PROD ↔ Odoo ERP` en `USD`)
- Batería de pruebas `/pruebame` (`run_tests.ps1`)
