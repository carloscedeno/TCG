# Incident Report: PostgreSQL I/O Saturation, `503 PGRST002` & Auth `504` Timeouts

## 🛑 Summary
Users reported severe site slowness and login failures (`504 request_timeout` / `500 dial tcp [::1]:5432: i/o timeout` on `/auth/v1/token`, plus `503 PGRST002` on PostgREST). Traffic inspection across Cloudflare (`geekorium.shop`) and Supabase (`sxuotvogwvmxuvwbsscv`) ruled out any DDoS or credential-stuffing attack.

## 🔍 Root Cause Analysis
1. **Unbounded `public.price_history` Growth (`2,459 MB` / `13,387,505` rows):** Accounted for ~89% of the `2,770 MB` database on a small compute tier (`224 MB` `shared_buffers`), exhausting disk I/O burst capacity (`checkpoint write=53.6 s` for 30 buffers).
2. **Continuous Unindexed Admin Polling (`AdminDashboard.tsx`):**
   - `AdminDashboard.tsx` ran `fetchTasks()` and `fetchStats()` on a `30 s` `setInterval` even when tabs were backgrounded.
   - After `1111b88d` fixed an invalid UUID filter, `card_printings?select=updated_at&updated_at=not.is.null&order=updated_at.desc&limit=1` started executing every 30–60 s.
   - Existing `idx_card_printings_updated_at` used `(updated_at DESC NULLS LAST)`, whereas PostgREST generates `ORDER BY updated_at DESC` (`NULLS FIRST` by default), forcing a full `Seq Scan + Sort` over `227 MB` (`~7.8 s`, timing out ~60 times/hour).

## 🛠️ Resolution
1. **Frontend (`2ad190d2` → Cloudflare Pages `23938811`):** Removed the `30 s` `setInterval` polling and redundant `.neq('printing_id', ...)` filter in `frontend/src/pages/Admin/AdminDashboard.tsx`.
2. **Database Indexes (`20261128000002`, `20261129000002`):**
   - Added `idx_card_printings_updated_at_desc` on `public.card_printings (updated_at DESC) WHERE updated_at IS NOT NULL` (`7,828 ms` → `0.164 ms` `Index Only Scan`) and `idx_orders_created_at_desc`.
   - Dropped `idx_card_printings_updated_at` and 4 other unused indexes; added covering indexes for all 31 unindexed foreign keys plus `products` partial indexes.
3. **Storage & Retention:** Purged `price_history` down to a 7-day window (`33,006` rows / `6.2 MB`, DB total `313 MB`) and added batched 7-day pruning in `scripts/sync/mtg/ck_sync.py`.
4. **Security Hardening (`20261129000001`):** Rotated admin credentials, removed hardcoded test passwords from `frontend/tests/e2e/auth.setup.ts` and `supabase/FIX_ADMIN_AUTH.sql`, and hardened 8 admin `SECURITY DEFINER` RPCs with `is_admin()`/`search_path` guards.

## ✅ Verification
- `EXPLAIN (ANALYZE, BUFFERS)` on `card_printings.updated_at DESC LIMIT 1`: `Index Only Scan`, `0.164 ms`.
- Supabase `edge_logs`: `0` `5xx` errors after recovery (`04:00Z`–`06:45Z`).
- `get_advisors(performance)`: `unindexed_foreign_keys` `31 → 0`.
- `get_advisors(security)`: `0` `ERROR` lints.

---
**Date**: 2026-11-28 / 2026-11-29
**Modules**: `frontend/src/pages/Admin/AdminDashboard.tsx`, `scripts/sync/mtg/ck_sync.py`, `supabase/migrations/`
