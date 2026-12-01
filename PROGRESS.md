# 📈 Progress Report - Geekorium Optimization

**Last Updated**: 2026-11-30 02:02 (SortSwift DFC Flip Restoration, Multi-language Inventory & Desktop/Mobile Banners)

**Status**: ✅ Cart Performance | ✅ Cart Context Unification | ✅ Optimistic UI | ✅ Accessories Module | ✅ Polymorphic Checkout | ✅ Public Tracking RLS | ✅ Admin Visibility | ✅ Dev Branch Recreation | ✅ Catalog & Inventory Sync | ✅ Quick Add UX Optimized | ✅ Performance Optimization (Batch Fetch) | ✅ Global 'Nuevo' Feature | ✅ Schema Fallback implemented | ✅ Strixhaven Visibility Fix | ✅ Production Checkout Restored | ✅ Pokémon PKM Standardization | ✅ Security Audit & Cleanup | ✅ Dynamic Discounts & Visual Integrity | ✅ Bulk Import Catalog Sync | ✅ User Dashboard & TCG Player IDs | ✅ Address Book CRUD | ✅ Independent Billing Address | ✅ Order History & Pre-order Estimated Dates | ✅ Event Timezone Correction | ✅ Multi-Cart POS Checkout Isolation | ✅ 3-Block Card Detail & Variant Normalization | ✅ DB Capacity Purge & Security/Performance Hardening | ✅ Multilanguage Inventory & Hero Banners | ✅ SortSwift DFC Flip Restoration

---

This session restored dual-faced card (DFC) flipping across SortSwift-imported MTG printings (SQL `card_faces` backfill in PROD/DEV, Edge Function `api`/`tcg-api`/`sortswift-sync` updates, `getTwoSidedFaces` filtering, and centered translucent flip button UI in `CardDetailBlocks.tsx` avoiding P/T obstruction).

---

## Completed Work

### ✅ SortSwift DFC Flip Restoration & Centered Flip Button (Nov 2026)

- **SQL Backfill & Ingestion Parity (`20261130000002_backfill_dfc_card_faces.sql` & `sortswift-sync`)**: Backfilled `card_faces` on SortSwift MTG printings from equivalent Scryfall records in PROD and DEV; added `<Front> // %` prefix matching in `sortswift-sync` (`v4` PROD / `v9` DEV).
- **API & Frontend Resolution (`api`, `tcg-api`, `api.ts`, `cardLanguage.ts`, `CardModal.tsx`, `CardDetail.tsx`)**: Fixed `api`/`tcg-api` to read `printing.card_faces` and expose `card_faces` in `all_versions`; added `getTwoSidedFaces` so split/adventure cards without separate back artwork are excluded.
- **Centered Translucent Flip UI (`CardDetailBlocks.tsx`)**: Fixed `displayImage` overwrite blocking flipped back faces and centered `[data-testid="flip-card-button"]` with subtle opacity (`opacity-45`) and cyan hover reveal (`group-hover/card:opacity-85 hover:!opacity-100`) so creature P/T (`3/3`) remains unobstructed.
- **Verification**: Passed `npm run build`, Jest (`12/12` suites / `53/53` tests), `pytest tests/unit` (`34 passed`), and live Playwright checks on `https://geekorium.shop`.

### ✅ Production DB Purge, Admin Security Hardening & Performance Indexing (Nov 2026)

- **Capacity & Retention (`price_history` + `ck_sync.py`)**: Purged >13.3M stale rows from `public.price_history` (retaining 7 days / 33,006 rows), reducing production DB size from `2,770 MB` to `319 MB`, validated `price_history_printing_id_fkey`, and added automated 7-day batched pruning to `scripts/sync/mtg/ck_sync.py`.
- **Admin Auth & Repo Secret Cleanup**: Rotated production admin passwords (`admin@geeko.com`, `carlos.cedeno.balbas@gmail.com`) with session/refresh-token revocation, converted `frontend/tests/e2e/auth.setup.ts` to require env vars, replaced the hardcoded password in `supabase/FIX_ADMIN_AUTH.sql`, and untracked `frontend/playwright/.auth/user.json`.
- **Security Hardening (`20261129000001_security_hardening_admin_rpcs_and_views.sql`)**: Added `is_admin()`/`service_role` checks, `SET search_path = public`, and `REVOKE FROM PUBLIC, anon` across 8 exposed admin `SECURITY DEFINER` RPCs and triggers; switched `products_with_prices` to `security_invoker = true`; added public `SELECT` RLS policy on `sets`.
- **Performance Indexing (`20261129000002_performance_indexes_and_cleanup.sql`)**: Added partial offer/stock indexes on `products`, covered all 31 unindexed FKs, dropped 1 duplicate constraint (`cart_items_cart_product_key`) and 5 unused indexes, and ran `VACUUM ANALYZE`.

### ✅ Grid Highest-Price Variant, 3-Block Card Detail & Variant Normalization (Nov 2026)

- **Catalog Grid (`Card.tsx` + `get_products_filtered` / `get_products_stock_by_printing_ids`)**: Updated PROD & DEV RPCs to always surface the highest-priced variant per card while aggregating total stock across all versions; updated grid cards with set code, total availability, `FOIL` badge, discount pill, and formatted cost.
- **3-Block Detail View (`CardDetailBlocks.tsx`, `CardModal.tsx`, `CardDetail.tsx`, `tcgRegistry.ts`)**: Built compact 3-block desktop layout (and vertical mobile stack) showing image, TCG + card title + edition + collector `#`, 6 MTG format legalities, finish selector/price/quantity buy box, and separated Normal/Foil version list; fixed synthetic `-foil`/`-nonfoil` ID matching in `CardModal.tsx`.
- **Canonical Variant Grouping (`sortswift-sync`)**: Normalized 205 parenthetical suffixes (`(Borderless)`, `(Showcase)`, etc.) in PROD & DEV and deployed `sortswift-sync` (PROD `v2`, DEV `v7`) with `normalizeCardBaseName`.
- **Automated Verification**: Added `frontend/src/tests/CardDetailBlocks.test.tsx` and passed `/pruebame -Mode full` (`tsc/vite build`, `34` Python unit, `10/10` Jest suites / `41` tests, `1` Python integration, `6` Playwright smoke).

### ✅ Multi-Cart POS Customer Checkout & Odoo Partner Matching (Nov 2026)

- **POS Checkout Session Isolation (`CheckoutPage.tsx`)**: Skipped Admin profile/address prefill strictly when `cartData.is_pos` is true; added optional `profiles` customer linking while allowing orders with `user_id = null` and optional email when the buyer has no web account.
- **Clean Order Identity Propagation (`frontend/src/utils/api.ts`)**: Guarded `auth.getUser().email` fallback with `userData.user?.id === orderData.userId` and forwarded customer contact fields to `odoo-sync`.
- **Odoo `res.partner` Resolution (`supabase/functions/odoo-sync/index.ts`)**: Filtered placeholder emails/cedulas, added prioritized matching (`email`, `vat`, `phone`, `name`), prevented overwriting existing Odoo partner names, and deployed to PROD (`v15`) and DEV (`v21`).
- **Automated Verification**: Added `frontend/src/tests/CheckoutPos.test.tsx` (`3 passed`) and passed full `/pruebame` regression (`tsc/vite build`, 34 Python unit, 7/7 Jest suites / 33 tests, 1 Python integration, 6 Playwright smoke).

### ✅ Registration UX & Top Navigation (Compound v66)

- **Registration Modal Expansion**: Improved the `AuthModal` component to smoothly expand vertically (`max-h-[95vh]` with `overflow-y-auto`) when switching to registration mode, maintaining the existing fade-in/zoom-in animations.
- **Enhanced Profile Data Collection**: Integrated new registration fields directly into the Supabase Auth `signUp` metadata payload (Document Type/Number, First/Last Name, Phone), ensuring the `profiles` table is automatically populated.
- **Password Visibility Toggle**: Implemented eye-icon toggles (`Eye` and `EyeOff` from `lucide-react`) for password fields to enhance user experience.
- **Navigation Routing**: Updated the "Hechizos" link in the header navigation to point directly to Magic: The Gathering Singles (`/?tab=marketplace&game=MTG&category=Singles`).

### ✅ Event Timezone Correction (Compound v65)

- **Timezone Normalization**: Solved a 4-hour offset discrepancy for events in Caracas (UTC-4).
- **Date Formatting**: Added `formatToLocalDatetime` utility to `EventsPage.tsx` to handle precise conversions from UTC database strings to local `datetime-local` inputs.
- **Data Integrity**: Ensured new and updated events are saved securely in ISO UTC format (`.toISOString()`) to maintain database integrity while displaying correctly on the local frontend.

### ✅ User Dashboard & Checkout Addresses (Compound v64)

- **Database Structure (Supabase Migrations)**: Created table `user_addresses` enabling multiple shipping and billing addresses per profile. Configured RLS policies so users only access their own. Wrote database trigger `user_address_defaults_trigger` to atomically guarantee a single default shipping address and a single default billing address. Added Wizards Email, Pokémon ID, and Bandai ID columns to `profiles` to support official TCG tournament registration. Added `release_date` to `accessories` to track pre-order arrival dates.
- **TCG Player IDs & Security**: Integrated TCG Player IDs into user profile settings and card-style dashboard display. Implemented password update options directly in profile settings, along with a magic link recovery request option.
- **Address Book CRUD**: Designed and built the `AddressBook.tsx` component to add, edit, delete, and set addresses as default. Features premium Geeko Noir aesthetics, hover effects, and validation indicators.
- **Checkout Auto-Fill & Billing Address**: Integrated saved addresses directly into checkout shipping form via a dropdown selection. Added option to save a new address to the address book upon confirming the order. Implemented support for a separate billing address using a dedicated form toggle.
- **Order Filters & Pre-order Estimates**: Added category filters (Singles, Sealed, Preventas) to the customer order list. Computed and displayed estimated release date banners on preventas under both the history tab and tracking details.

### ✅ Database Infrastructure

- **Branch Recreation**: Eliminated corrupt `dev` branch and created a clean one keyed to `bqfkqnnostzaqueujdms`.

- **Schema Alignment**: Manually reconstructed the catalog schema (`games`, `sets`, `cards`, `card_printings`, `products`) to ensure 100% parity with production metadata.

- **Project Linking**: Successfully linked local development to the new branch via `npx supabase link`.



### ✅ Data Synchronization (Compound v45)

- **API-Based Sync**: Implemented a robust HTTPS/PostgREST synchronization strategy to bypass local DNS restrictions (`getaddrinfo failed`).

- **Inventory Filtering**: Optimized data volume by syncing only the **14,136 products** in active inventory (along with their specific card and printing ancestors).

- **Automation Scripts**: Created reusable tools in `scripts/debug/` (`sync_inventory_only.py`, `sync_data_api.py`) for future environment refreshes.



### ✅ User Experience & Catalog Refinement (Compound v46)

- **Quick Add to Cart**: Reactivated the "Fast Add" feature with a new premium UI (overlay on image). 

- **Finish-Aware Cart Logic**: Optimized `Card.tsx` and `add_to_cart_v2` integration to correctly handle foil/nonfoil/etched variants during one-click additions.

- **Automated Price Propagation**: Updated `sync_cardkingdom_api.py` to automatically sync `products` table prices with the latest CardKingdom market data after every catalog update.

- **Env Health**: Restored missing `fastapi-mail` dependency in the dev environment to unblock automated tests.



### ✅ UX Polishing & Production Deployment (Compound v47)

- **Touch-First Visibility**: Changed the "Quick Add" button from hover-only to **permanently visible**. This solved visibility issues on mobile and touch devices where hover states don't exist.

- **Icon Refinement**: Replaced the Shopping Cart icon with a **Plus sign (+)** for a more intuitive "Add" action.

- **Micro-Animations**: Implemented a smooth horizontal expansion on hover that reveals the "AÃ±adir al carrito" text without shifting the layout.

- **Render Optimization**: Removed a restrictive `React.memo` custom comparison that was preventing the `showCartButton` prop updates from triggering re-renders.

- **Production Merge**: Pushed the finalized visibility fixes to the `main` branch to resolve 404/build errors on `www.geekorium.shop`.



### ✅ Performance Optimization - Guest Cart (Compound v48)

- **Batch Processing**: Replaced sequential API calls with a batch-fetch strategy for guest carts, reducing latency from $O(N)$ to $O(1)$ database trips.

- **Context Mapping Fix**: Resolved a data mapping issue in `CartContext` where nested product properties were being lost, ensuring correct price and image display.

- **Production Performance**: Successfully deployed these optimizations to both `dev` and `main` branches.

- **Sort Vectorization**: Fixed TypeScript implicit `any` errors that were blocking the production build pipeline.

- **Pricing Integrity**: 

    - [x] Corrección de RLS para creación de accesorios

    - [x] Sincronización de campo `category` en formularios administrativos

    - [x] Multi-image support para accesorios (Galería)

    - [x] Implementación de Bulk Import (completada)



## 🧠 COMPOUND: Sincronización de Catálogo y Remediación de Importación Masiva (v63)

**Date**: 2026-05-13 11:30

### Objective

Resolver fallos en la carga masiva de inventario mediante la sincronización de metadatos faltantes y el endurecimiento de la lógica de upsert en la base de datos.

### Knowledge Codification

#### 1. Remediación Automática de Catálogo (Scryfall Sync)

- **Feature**: Creados scripts de utilidad (`fetch_missing_cards.py`) que utilizan IDs de Scryfall para parchar automáticamente el catálogo maestro cuando se detectan sets o cartas faltantes.
- **Rule**: Ninguna importación de inventario debe fallar por restricciones de llave foránea si el ID de Scryfall es válido; el sistema debe ser capaz de auto-abastecerse de metadatos.

#### 2. Endurecimiento de Upsert (SQL Constraints)

- **Pattern**: Uso de `ON CONFLICT ON CONSTRAINT products_printing_id_condition_finish_key` en lugar de targets de columnas genéricos.
- **Lesson**: Esto previene ambigüedades en tablas con columnas que permiten nulos (`finish`) o donde existen múltiples índices parciales.

#### 3. Integridad Visual de Tokens y Sets Especiales

- **Optimization**: Los tokens (sets terminados en `C`, `Tokens`) ahora se registran correctamente vinculándolos a sus juegos correspondientes (`MTG`), asegurando que las imágenes y rarezas sean visibles en el storefront.

### Technical Validation

- **Frontend Build**: Success.
- **Database**: 24 productos fallidos cargados exitosamente tras el parche de catálogo.
- **Unit Tests**: 28 Passed.



### ✅ Global "Nuevo" (New) Feature (Compound v49)

- **Attribute Source**: Shifted from `created_at` to `updated_at` to accurately reflect re-stocks and stock updates as "New" events.

- **Global Badges**: Implemented premium "Nuevo" badges with purple gradients and ping animations across the Marketplace, search, and admin dashboard.

- **Decoupled Filtering**: Refactored frontend and backend (RPCs) to allow independent toggling of the "Nuevo" filter. Users can now filter for new items and sort them by price, name, or stock simultaneously.

- **Graceful Fallback**: Implemented SQL logic that automatically drops the 12-day "New" window restriction if no items are found, ensuring the marketplace never displays an empty state when "Nuevo" is active.

- **Production Deployment**: Successfully migrated database RPCs and deployed frontend code to `main`.



### ✅ Strixhaven Inventory Visibility (Compound v51)

- **Metadata Synchronization Trigger**: Fixed a critical bug in the `sync_product_metadata` PostgreSQL function that was omitting `type_line`, `colors`, and `release_date`.

- **Database Self-Healing**: Implemented an "Integer Fix" for the price source ID in the DB trigger to prevent UUID cast errors during mass updates.

- **Mass Inventory Sync**: Successfully performed a "Touch" update on 938 products to populate missing metadata from the master catalog.

- **View Refresh**: Refreshed the `mv_unique_cards` materialized view to propagate visibility changes to the public marketplace.

- **Production Verification**: Confirmed that "Secrets of Strixhaven" (SOS/SOA/SOC) cards are now fully visible and functional in the production environment.



### ✅ Accessories & Polymorphic Checkout (Compound v52)

- **Accessories Module**: Full integration of deck boxes, sleeves, and playmats with a dedicated management interface and storefront section.

- **Polymorphic Checkout**: Refactored `create_order_atomic` to support mixed orders (cards + accessories) in a single transaction with automatic stock decrement.

- **Guest Tracking RLS**: Implemented public RLS policies allowing tracking of orders via ID without authentication.

- **Robust ID Recovery**: Updated frontend mapping to extract IDs from multiple cart data sources (Guest/Logged-in/Legacy).

- **Admin Orders View**: Updated the dashboard to perform polymorphic joins, showing correct names and images for both cards and accessories in order summaries.



### ✅ Full Cart Unification & State Preservation (Compound v53)

- **Unified Data Model**: Standardized the `CartItem` interface across `CartContext` and `CartDrawer` to explicitly support both `product_id` and `accessory_id`.

- **API Mapping Fix**: Enhanced `fetchCart` to correctly map accessory data from the database and implemented a robust fallback mechanism that queries the `accessories` table for missing details.

- **State Preservation**: Resolved a bug where accessories would lose their identification during periodic cart refreshes, ensuring market price tracking and persistence work for all item types.

- **Mixed Order Reliability**: Simplified the checkout mapping logic to use the unified data structure, ensuring both cards and accessories are correctly identified and processed in the same order.



### ✅ Remediación E2E: Checkout "Por Encargo" (Compound v57) — 2026-05-07

- **Bypass de Stock**: Refactorizado el RPC `create_order_atomic` para permitir órdenes incluso con stock insuficiente, cumpliendo la Regla de Negocio 4. Los ítems se marcan automáticamente como `is_on_demand`.

- **UI de Feedback**: Implementados badges de "POR ENCARGO" en el resumen de checkout para ítems cuya cantidad exceda el stock físico.

- **WhatsApp Sync**: Actualizada la generación de mensajes de WhatsApp con encabezados y etiquetas de ítem específicas para pedidos bajo demanda.

- **Notificaciones**: Sincronización de notificaciones por correo para persistir el estado "Por Encargo" en la comunicación con el cliente.

- **Migración Crítica**: Preparada la migración `20260507120000` para estabilizar el esquema de pedidos en el entorno remoto.



### ✅ Sincronización de Catálogo y Remediación de Importación Masiva (v63) — 2026-05-13
- **Identificación de Gaps**: Diagnosticados fallos en la carga masiva debido a la ausencia de metadatos para los sets **TM3C**, **TECC** y **TMOR**.
- **Sincronización con Scryfall**: Implementados scripts de recuperación (`fetch_missing_cards.py`) para extraer datos oficiales de la API de Scryfall y parchar el catálogo.
- **Endurecimiento de Upsert**: Refactorizado el proceso de carga SQL para utilizar restricciones de unicidad explícitas (`products_printing_id_condition_finish_key`), resolviendo ambigüedades en el `ON CONFLICT`.
- **Remediación de Inventario**: Cargados exitosamente 24 ítems fallidos en la tabla `products`, garantizando que todas las cartas importadas tengan sus ancestros (`sets`, `cards`, `card_printings`) correctamente vinculados.
- **Paridad de Datos**: Asegurada la integridad visual de los nuevos ítems mediante la propagación de URLs de imagen y metadatos de rareza desde el catálogo maestro.


---



## Lessons Learned & System Compounding



1. **Connectivity Resilience**: When direct Postgres (port 5432) connections are blocked or fail due to DNS, the Supabase REST API (Port 443) is a reliable and high-performance fallback for data migration.

2. **Filtered Duplication**: For dev environments, syncing only the "Active Shop Catalog" (Inventory) provides a faster and more cost-effective development experience compared to a full world-catalog dump.

3. **Batch Vectorization**: Moving from sequential API calls to batch queries (`.in()`) is the single most effective way to eliminate UI lag in cart operations without complex state management.

4. **Resilient Data Upsert Constraints**: When syncing tables across non-homogeneous production vs preview branches, catching `42P10` constraint exceptions prevents batch blockages from schema disparities.

5. **UI-Critical Metadata**: Frontend visibility depends on specialized metadata (`type_line`, `colors`). Database triggers must ensure 100% field coverage when syncing from catalog to inventory to avoid "ghost" cards.

6. **TypeScript State Type Safety in Form Resets — 2026-05-09**: Always ensure form reset objects include all mandatory fields when updating complex state, preventing TS2345 errors during type inference.

7. **Endurecimiento de RLS para Tablas Administrativas — 2026-05-09**: Policies must explicitly verify the `admin` role in `public.profiles` using `auth.uid()` to ensure security and prevent unauthorized access.



*Generated by Strata Finalize Module.*



### ✅ Pantone Standardization & Visual Consistency (Compound v59)

- **Color Parity**: Replaced all hardcoded `neutral-400/500/600` classes with branded tokens (`text-text-low`, `text-text-high`) in 9 core components, ensuring dev environment matches production guidelines.

- **Foil Integrity**: Refactored `CardDetail.tsx` to fix image "opacity" issues. Shimmer effects are now applied as separate overlays with 30% opacity, preserving the clarity of the original card art.

- **Build Stabilization**: Resolved syntax errors (TS1381) in `CartDrawer.tsx` caused by ternary operator corruption during refactoring.

- **Production Parity**: Verified successful build and deployment to the `dev` branch.



### ❓ Pokemon TCG Stabilization (Compound v54)

- **Game Code Standardization**: Aligned all application layers (Frontend, URL params, RPCs, Scripts) to use the 3-letter code PKM, resolving inconsistencies with POKEMON and complying with Law 18.

- **Environment Parity Audit**: Performed a deep-dive audit of the dev Supabase project (bqfkqnnostzaqueujdms), identifying correct game IDs (10) and verifying current data gaps (0 sets/products).

- **Navigation Logic**: Fixed the Pokemon navigation link in the header and the filter state in Home.tsx to ensure reactive updates and correct URL generation.

- **Universal RPC Normalization**: Updated get_products_filtered to handle multiple game code variants gracefully, mapping them to the internal standard PKM.

- **Automation Readiness**: Updated populate_pokemon_products.py and diagnostic tools for the Sandbox environment, enabling instant data population.

- **Security Remediated**: 100% of hardcoded passwords removed from the codebase.



### ✅ Seguridad y Saneamiento de Credenciales (Compound v55)

- **Remediación Masiva**: Eliminación de contraseñas hardcodeadas en más de 60 scripts mediante limpieza automatizada (`cleanup_secrets.py`).

- **Parametrización de Entorno**: Transición de URLs estáticas a variables de entorno (`DATABASE_URL_PROD`, `DATABASE_URL_DEV`) siguiendo la nueva Ley de Seguridad 21.

- **Protección de Ramas**: Saneamiento de las ramas `dev` y `main`, eliminando secretos del código fuente y asegurando `.gitignore` contra futuras fugas.

- ✅ Consolidación TCG y Branding (Mayo 2026): Unificación total de códigos canónicos (`YGO`, `PKM`, `OPC`) eliminando capas de mapeo legacy. Refinado RPC de Artilugios para filtrado estricto por juego.

- **Auditoría de Artefactos**: Eliminación de archivos de credenciales huérfanos (`prod_credentials.txt`) y desactivación de archivos de entorno rastreados.

- **Acceso Directo**: En producción, leer siempre desde variables de entorno del host o gestores de secretos.

- **Principio de Mínimo Privilegio (RLS)**: Todas las tablas administrativas (`accessories`, `hero_banners`, `products`) DEBEN tener habilitado RLS y sus políticas DEBEN verificar explícitamente el rol `admin` mediante un `EXISTS` en `public.profiles` (`profiles.id = auth.uid() AND profiles.role = 'admin'`). Evitar políticas basadas solo en `TO authenticated`.



### ✅ Estabilización de Precios en Producción (v56)

- **Sincronización Atómica**: Ejecutado script SQL optimizado que procesó **148,297 precios** de Card Kingdom.

- **Denormalización Resiliente**: Actualizados **38,758 card printings** y **2,993 productos** en producción con 0% de error.

- **Hardening de CI/CD**: Inyectado secreto `DATABASE_URL` en `omni-sync.yml` y refactorizado `common/db.py` para aislamiento total de producción.

- **Paridad Storefront**: Refrescada la vista `mv_unique_cards`, garantizando que el marketplace refleja fielmente los precios de mercado.

- **Auditoría Final**: Confirmados **0 mismatches** entre tablas de inventario y catálogo.



### ❓ Identidad Visual y Logos Premium (Compound v57)

- **Librería de Assets TCG**: Desplegada estructura en public/logos/tcg con soporte para variantes de color (selector) y blanco/negro (sidebar/admin).

- **UI Anti-Clipping**: Resuelto problema de recorte visual en el selector circular mediante optimización de padding y eliminación de overflow restrictivo.

- **Consistencia Administrativa**: Integrados iconos en la gestión de eventos para mejorar la precisión operativa.

- **Resizing Global**: Ajustadas dimensiones de iconos en Header y Sidebar para máxima legibilidad.



### ? Soporte Multi-Imagen y Carrusel Premium (Compound v58)

- **Ampliación de Esquema**: Añadida columna dditional_images (text[]) a accesorios con soporte en RPCs.

- **Admin UI**: Implementado sistema de carga múltiple con previsualización y selección de imagen principal.

- **Carousel Dinámico**: Integrado visor premium en CardModal con soporte para swipe, navegación por puntos y transiciones de desenfoque suaves.

- **Optimización de Datos**: Se mantiene la imagen principal fuera del array para compatibilidad y performance en grids.



### ✅ Estabilización de Banners TCG y Desacoplamiento de UI (v60) — 2026-05-08

- **Independencia de Banners**: Desacoplada la lógica de `HeroSection` de la vista de dashboard de ofertas, restaurando la parrilla de productos en las navegaciones por TCG.

- **Normalización de Códigos**: Implementada capa de mapeo de alias (`PKM -> POKEMON`, `YGO -> YUGIOH`) para garantizar que los banners se encuentren independientemente del código enviado por el frontend.

- **Limpieza Administrativa**: Filtrado el panel de banners para mostrar solo los 8 TCGs destacados del menú, eliminando ruidos y duplicados de la base de datos.

- **Seguridad RLS**: Habilitado RLS y aplicadas políticas de lectura pública en las tablas de metadatos (`games`, `conditions`, `sources`).

- **Integridad de Datos**: Estandarizados los registros de `hero_banners` y activados los juegos faltantes (`RFB`, `DGM`, `GND`) en la base de datos.



### ✅ Unified Cart & Discount Synchronization (v62) — 2026-05-11
- **Unified Cart Logic**: Refactored pi.ts to rely on the get_user_cart RPC as the primary source of truth for authenticated users, removing inefficient client-side mapping.
- **Guest Cart Parity**: Implemented real-time discount calculation for the local storage (guest) cart, ensuring accessories and cards reflect correct prices.
- **Resolved 404/Fallback Bugs**: Added diagnostic logging and fixed the fallback logic in etchCardDetails. The system now correctly distinguishes between accessory UUIDs and card printing IDs.
- **Discount Metadata Integration**: Updated CartDrawer.tsx to include original_price strike-throughs and discount_percentage badges, ensuring UI price parity.

### ✅ Accessory Creation Fix & Category Standardization (v61) — 2026-05-09

- **Database Integrity**: Fixed a critical crash in the "Nuevo Producto" drawer caused by a missing `category` field (NOT NULL constraint).

- **Taxonomy Synchronization**: Derived the human-readable category name from the selected `category_code` before database insertion.

- **Dynamic Taxonomy**: Refactored `CatalogPage.tsx` to replace the hardcoded categories list with a dynamic feed from the `accessory_categories` database table.

- **Edit Logic Hardening**: Updated the accessory editing flow to synchronize both the `category` name and `category_code` for full database consistency.

- **Resilience**: Implemented automatic normalization of empty category codes to `null` to maintain foreign key integrity.

- **Build Verified**: Confirmed project stability with a successful production build post-fix.



### 🔄 Odoo Inventory Engine & Reverse Sync (Compound v63)
- **Real-Time Inventory Lock:** Integrated erify_stock endpoint into the checkout flow, strictly validating stock against Odoo's qty_available and enforcing the is_storable flag to prevent ghost orders.
- **Smart Cart Auto-Adjustment:** Upgraded pi/index.ts to autonomously reconcile cart items and Supabase catalog stock upon Odoo verification failures (missing or insufficient items), preventing hard checkout errors and providing graceful UX.
- **Reverse Sync Architecture:** Completely rebuilt the Odoo Sales Order confirmation webhook to perform a reverse synchronization. The webhook now queries the final invoice lines from Odoo via RPC and overwrites the Supabase order_items and 	otal_amount to reflect modifications (taxes, additions, removals) made at the physical store.
- **Data Parity:** Executed a bulk injection script to set is_storable=True and migrate Supabase stock to stock.quant in Odoo for 115 products.


### 📦 Saneamiento de Inventario y Sync de Imágenes Odoo (Compound v64)
- **Odoo Image Sync**: Se activó un script daemon para subir las miniaturas de Scryfall (16,309 imágenes) al campo image_1920 de Odoo.
- **Saneamiento de Categorías**: Se corrigieron duplicidades de la categoría Singles, fusionando Magic: The Gathering con MTG y eliminando la carpeta redundante Juegos TCG.
- **Saneamiento de Catálogo**: Se implementó script de limpieza selectiva para archivar 125 productos sellados intrusos/antiguos en Odoo y Supabase, dejando el catálogo de preventa/sellado 100% paritario con el listado oficial de Erika.

### v65: Odoo Webhook Auth and Email Templates (2026-08-23)
- Fixed Odoo Webhook payload by ensuring webhook_field_ids contains partner fields.
- Bypassed Supabase Kong edge function auth block by switching pikey query param to custom secret.
- Debugged Supabase Email templates silently reverting to default due to Custom SMTP/DEV project discrepancy.

### ✅ Odoo eWallet Migration and ERP Customer Ingestion (Compound v66)
- **eWallet Edge Function**: Deployed odoo-ewallet-sync to synchronize Odoo loyalty.card balances to Supabase profiles.geek_credits and track history in credit_history.
- **Odoo Enhancements**: Created a global smart button on 
es.partner for quick eWallet access and a Python automation rule to sync manual cashier descriptions to the webhook.
- **Bulk Customer Ingestion**: Ingested >300 customers from a legacy ERP CSV into Odoo via XML-RPC, automatically assigning eWallet balances to those with debt.
- **Data Standardization**: Executed an XML-RPC script to sanitize all customer VAT (cedula) records, removing non-numeric characters (like 'V-' and dots).

- **Smart Webhook Redirection**: Added dynamic environment detection to Edge Functions (odoo-invite, odoo-ewallet-sync). If a delayed/legacy webhook hits the DEV project, it automatically proxies the JSON payload to the PROD equivalent, preventing lost webhooks from Odoo's queue and resolving the misdirected invitations issue.

### ✅ Odoo Events & Marketing Synchronization (v67)
- **Installed Event Module**: Ensured the standard event module is active in Odoo.
- **Odoo to Web Sync**: Deployed odoo-event-sync Edge Function and configured an Odoo webhook on event.event (create, write, unlink) to push event details (name, date, capacity) to the public.events table in Supabase.
- **Web to Odoo Registrations**: Deployed sync-event-registration Edge Function and a Database Webhook on event_registrations so that every new web registration automatically creates an event.registration record in Odoo, linking the attendee to their CRM profile via email.
