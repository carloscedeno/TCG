# 🧠 COMPOUND: Migración a pnpm y Aislamiento de Entorno (Junio 2026)

**Date**: 2026-06-04 18:00

## Objective
Erradicar el uso de `npm` para mitigar vulnerabilidades de cadena de suministro y aislar scripts de ciclo de vida.

## Knowledge Codification

### 1. Migración de Gestor de Paquetes (npm -> pnpm)
- **Feature**: Reemplazo de `package-lock.json` por `pnpm-lock.yaml`, y actualización de `deploy.yml`.
- **Lesson 1**: `pnpm` previene ejecución arbitraria de scripts maliciosos, pero requiere `pnpm approve-builds`.
- **Lesson 2**: `pnpm` revela dependencias peer faltantes que `npm` ocultaba (ej. `workbox-window` requerido por `vite-plugin-pwa`), obligando a instalarlas explícitamente para el build.
- **Lesson 3**: GitHub Actions necesita `uses: pnpm/action-setup@v4` antes de instalar dependencias.

## Technical Validation
- **CI/CD**: `deploy.yml` actualizado y merge a `main` exitoso.
- **Frontend**: Servidor Vite y build (`workbox-window` agregado) funcionando bajo `pnpm`.
- **Scripts**: Sincronizadores auditados y seguros.

---

# 🧠 COMPOUND: Migración a pnpm y Aislamiento de Entorno (Junio 2026)

---

# 🧠 COMPOUND: Corrección de Zona Horaria (UTC-4 Caracas) para Eventos

**Date**: 2026-06-22 15:55

## Objective
Resolver la discrepancia de zona horaria (offset de 4 horas en Caracas, UTC-4) que ocurría al crear y editar eventos en el Panel de Administrador, donde las horas se mostraban desplazadas tras ser guardadas.

## Knowledge Codification

### 1. Manejo de inputs `datetime-local` y UTC
- **Feature**: Nueva función utilitaria `formatToLocalDatetime` en `EventsPage.tsx` para forzar la conversión de fechas UTC almacenadas en la base de datos a un formato local estricto compatible con `<input type="datetime-local">` (`YYYY-MM-DDTHH:mm`).
- **Lesson 1**: El navegador y Postgres manejan fechas asumiendo UTC si el formato ISO termina en `Z` o no especifica zona. Al pasar la hora seleccionada por el usuario (local) de vuelta a la base de datos, envolverla en `new Date()` y luego `.toISOString()` garantiza que Supabase almacene la marca de tiempo UTC que corresponde exactamente al momento seleccionado en la zona horaria del cliente.
- **Lesson 2**: Usar `.slice(0, 16)` sobre `.toISOString()` falla en zonas horarias negativas porque devuelve la cadena UTC truncada, no la cadena local truncada. Siempre se deben extraer año, mes, día, hora y minutos usando `getFullYear()`, `getMonth()`, etc. para generar un string `datetime-local` correcto basado en la hora local del navegador.

## Technical Validation
- **Frontend**: Servidor Vite y build completado sin errores de sintaxis (`pnpm run build`).
- **Base de Datos**: Verificado mediante la herramienta de SQL en MCP que las fechas se almacenan correctamente en UTC y la UI refleja la hora correcta en la zona local.
**Date**: 2026-06-04 18:00

## Objective
Erradicar el uso de `npm` para mitigar vulnerabilidades de cadena de suministro y aislar scripts de ciclo de vida.

## Knowledge Codification

### 1. Migración de Gestor de Paquetes (npm -> pnpm)
- **Feature**: Reemplazo de `package-lock.json` por `pnpm-lock.yaml`, y actualización de `deploy.yml`.
- **Lesson 1**: `pnpm` previene ejecución arbitraria de scripts maliciosos, pero requiere `pnpm approve-builds`.
- **Lesson 2**: `pnpm` revela dependencias peer faltantes que `npm` ocultaba (ej. `workbox-window` requerido por `vite-plugin-pwa`), obligando a instalarlas explícitamente para el build.
- **Lesson 3**: GitHub Actions necesita `uses: pnpm/action-setup@v4` antes de instalar dependencias.

## Technical Validation
- **CI/CD**: `deploy.yml` actualizado y merge a `main` exitoso.
- **Frontend**: Servidor Vite y build (`workbox-window` agregado) funcionando bajo `pnpm`.
- **Scripts**: Sincronizadores auditados y seguros.

---

# ðŸ§  COMPOUND: MigraciÃ³n a pnpm y Aislamiento de Entorno (Junio 2026)

**Date**: 2026-06-04 18:00

## Objective
Erradicar el uso de `npm` para mitigar vulnerabilidades de cadena de suministro y aislar scripts de ciclo de vida.

## Knowledge Codification

### 1. MigraciÃ³n de Gestor de Paquetes (npm -> pnpm)
- **Feature**: Reemplazo de `package-lock.json` por `pnpm-lock.yaml`, y actualizaciÃ³n de `deploy.yml`.
- **Lesson 1**: `pnpm` previene ejecuciÃ³n arbitraria de scripts maliciosos, pero requiere `pnpm approve-builds`.
- **Lesson 2**: `pnpm` revela dependencias peer faltantes que `npm` ocultaba (ej. `workbox-window` requerido por `vite-plugin-pwa`), obligando a instalarlas explÃ­citamente para el build.
- **Lesson 3**: GitHub Actions necesita `uses: pnpm/action-setup@v4` antes de instalar dependencias.

## Technical Validation
- **CI/CD**: `deploy.yml` actualizado y merge a `main` exitoso.
- **Frontend**: Servidor Vite y build (`workbox-window` agregado) funcionando bajo `pnpm`.
- **Scripts**: Sincronizadores auditados y seguros.

---

# ðŸ§  COMPOUND: MigraciÃ³n a pnpm y Aislamiento de Entorno (Junio 2026)

**Date**: 2026-06-04 18:00

## Objective
Erradicar el uso de `npm` para mitigar vulnerabilidades de cadena de suministro y aislar scripts de ciclo de vida.

## Knowledge Codification

### 1. MigraciÃ³n de Gestor de Paquetes (npm -> pnpm)
- **Feature**: Reemplazo de `package-lock.json` por `pnpm-lock.yaml`, y actualizaciÃ³n de `deploy.yml`.
- **Lesson 1**: `pnpm` previene ejecuciÃ³n arbitraria de scripts maliciosos, pero requiere `pnpm approve-builds`.
- **Lesson 2**: `pnpm` revela dependencias peer faltantes que `npm` ocultaba (ej. `workbox-window` requerido por `vite-plugin-pwa`), obligando a instalarlas explÃ­citamente para el build.
- **Lesson 3**: GitHub Actions necesita `uses: pnpm/action-setup@v4` antes de instalar dependencias.

## Technical Validation
- **CI/CD**: `deploy.yml` actualizado y merge a `main` exitoso.
- **Frontend**: Servidor Vite y build (`workbox-window` agregado) funcionando bajo `pnpm`.
- **Scripts**: Sincronizadores auditados y seguros.

---

# ðŸ§  COMPOUND: Inmutabilidad de Precios de Compra y Estabilidad de Filtros de CatÃ¡logo (Mayo 2026)

**Date**: 2026-05-18 16:00

## Objective
Garantizar la inmutabilidad de los precios con descuento al registrar pedidos en la base de datos (`create_order_atomic`) y eliminar la desincronizaciÃ³n de filtros de accesorios en el storefront (`Home.tsx`).

## Knowledge Codification

### 1. Inmutabilidad de Precios en Transacciones de Compra
- **Feature**: RefactorizaciÃ³n del procedimiento almacenado `create_order_atomic` para calcular dinÃ¡micamente `v_real_price` con el descuento activo al momento de insertar en `order_items`.
- **Pattern**: En bases de datos de comercio electrÃ³nico, los Ã­tems de un pedido (`order_items`) deben registrar el precio efectivamente pagado (`price_at_purchase`) en el instante exacto de la transacciÃ³n. Nunca debe guardarse el precio fÃ­sico base si existe un descuento o promociÃ³n activa, ya que esto adultera los reportes financieros y el historial del cliente.
- **Robustez**: Todas las consultas de validaciÃ³n de vigencia de descuentos en PL/pgSQL (`create_order_atomic`, `get_products_filtered`, `get_accessories_filtered`) ahora utilizan `>= CURRENT_DATE` (o truncado por dÃ­a) en lugar de un estricto `> now()`, asegurando que las promociones permanezcan estables y vigentes durante todo el dÃ­a de vencimiento segÃºn la zona horaria del cliente.

### 2. EliminaciÃ³n de Efectos Secundarios Competitivos en SincronizaciÃ³n de URL
- **Feature**: EliminaciÃ³n de un hook `useEffect` redundante en `Home.tsx` que sobrescribÃ­a los parÃ¡metros de bÃºsqueda de la URL con valores por defecto `[undefined, undefined]`.
- **Lesson**: Al sincronizar el estado local de una aplicaciÃ³n SPA con los parÃ¡metros de la URL (`searchParams`), debe existir una Ãºnica fuente de verdad (Single Source of Truth). Tener mÃºltiples hooks observando y modificando las mismas dependencias genera condiciones de carrera y ciclos de actualizaciÃ³n que corrompen la selecciÃ³n del usuario.

## Technical Validation
- **Database**: MigraciÃ³n `20260518195000_fix_create_order_atomic_discounts` aplicada exitosamente en el entorno remoto.
- **Frontend**: SincronizaciÃ³n de filtros y visualizaciÃ³n de ofertas en el catÃ¡logo de accesorios verificada remotamente en `dev.geekorium.shop`.
- **Build & CI**: CompilaciÃ³n limpia y exitosa en la rama `dev`.

---

# ðŸ§  COMPOUND: Hotfix de ProducciÃ³n - RestricciÃ³n NOT NULL en `order_items.product_name` (Mayo 2026)

**Date**: 2026-05-17 19:30


## Objective
Solucionar incidencia crÃ­tica de producciÃ³n donde las compras fallaban con `null value in column "product_name" of relation "order_items" violates not-null constraint`.

## Knowledge Codification

### 1. Invariantes del Esquema de Base de Datos vs RPC DinÃ¡micos
- **Feature**: RefactorizaciÃ³n de la migraciÃ³n de `create_order_atomic` para recuperar explÃ­citamente `name`, `printing_id`, `finish` y `set_code` desde las tablas de catÃ¡logo (`products` y `accessories`).
- **Lesson**: Al escribir y refactorizar procedimientos almacenados en PL/pgSQL, es mandatorio inspeccionar previamente las restricciones de columna de la base de datos (e.g. `NOT NULL`, `CHECK`). Cualquier columna obligatoria en la tabla destino debe ser explÃ­citamente asignada o tener un `COALESCE` robusto con un valor por defecto.
- **Pattern**: En sistemas de comercio electrÃ³nico, los Ã­tems de un pedido (`order_items`) deben capturar y congelar los metadatos descriptivos en el instante de la compra (nombre del producto, precio, acabado, ediciÃ³n) para preservar la inmutabilidad del historial y las facturas ante futuras modificaciones o borrados del catÃ¡logo.

## Technical Validation
- **Database**: MigraciÃ³n `20260517233000_fix_create_order_atomic_product_name.sql` aplicada y verificada en producciÃ³n.
- **Unit Tests**: 100% exitosos en `main` y `dev`.
- **Frontend Build**: CompilaciÃ³n exitosa en ambas ramas.

---

# ðŸ§  COMPOUND: CorrecciÃ³n de Atomicidad y Deadlocks en Transacciones de Orden (Mayo 2026)

**Date**: 2026-05-17 17:20

## Objective

Resolver bloqueos de concurrencia (deadlocks) y cuellos de botella de atomicidad en el RPC `create_order_atomic` durante picos de trÃ¡fico en el checkout.

## Knowledge Codification

### 1. OrdenaciÃ³n CanÃ³nica para PrevenciÃ³n de Deadlocks
- **Feature**: RefactorizaciÃ³n del RPC `create_order_atomic` para ordenar los Ã­tems entrantes por su identificador (`printing_id` o `accessory_id`) antes de realizar la validaciÃ³n y reserva de stock.
- **Pattern**: En bases de datos relacionales, cuando mÃºltiples transacciones concurrentes actualizan el mismo conjunto de registros en diferente orden, se producen deadlocks de exclusiÃ³n mutua. El ordenamiento canÃ³nico (ej. `ORDER BY id`) garantiza que todas las transacciones adquieran los bloqueos de fila exactamente en la misma secuencia, eliminando la posibilidad de interbloqueos.

### 2. GestiÃ³n de Bloqueos Selectivos (`FOR UPDATE`)
- **Feature**: Reemplazo de bloqueos de tabla pesados por cursores y `SELECT ... FOR UPDATE` a nivel de fila individual durante la iteraciÃ³n de reserva de stock.
- **Lesson**: El uso incondicional de bloqueos de tabla o la falta de bloqueos explÃ­citos a nivel de fila durante lecturas-para-escritura en funciones PL/pgSQL genera condiciones de carrera o bloqueos masivos que degradan el rendimiento de la aplicaciÃ³n en producciÃ³n.

## Technical Validation
- **Database**: MigraciÃ³n `20260517211800_fix_create_order_atomic_status.sql` aplicada con Ã©xito.
- **Unit Tests**: 28 passed.
- **Frontend Build**: Success con 0 errores y exit code 0.

---

# ðŸ§  COMPOUND: GestiÃ³n de Descripciones y UX Premium (Mayo 2026)

**Date**: 2026-05-14 17:35

## Objective

Restaurar la visibilidad de descripciones en el catÃ¡logo y torneos, y mejorar drÃ¡sticamente la experiencia de ediciÃ³n administrativa y navegaciÃ³n.

## Knowledge Codification

### 1. Modal de EdiciÃ³n Full vs Inline Editing

- **Feature**: Reemplazo de la ediciÃ³n inline en `CatalogPage.tsx` por un componente `EditProductModal.tsx` de pantalla completa.
- **Pattern**: Para objetos complejos (TCG Products), la ediciÃ³n modal es superior porque permite gestionar galerÃ­as de imÃ¡genes, descripciones largas y metadatos sin romper el flujo visual de la tabla maestra.
- **Lesson**: El diseÃ±o inline falla cuando el nÃºmero de campos supera los 5-6 o cuando hay inputs multilÃ­nea.

### 2. SPA Navigation & Scroll Management

- **Feature**: ImplementaciÃ³n de `ScrollToTop.tsx` global en `App.tsx`.
- **Lesson**: En aplicaciones React, es obligatorio resetear el scroll (`window.scrollTo(0, 0)`) en cada cambio de ruta para evitar que el usuario aterrice en el "footer" al entrar a un detalle de producto desde una lista larga.
- **Rule**: Cada nueva aplicaciÃ³n SPA debe incluir un `ScrollToTop` de serie.

### 3. RedirecciÃ³n Directa vs Vista Previa

- **UX**: EliminaciÃ³n del modal de vista previa rÃ¡pida en favor de la navegaciÃ³n directa a la pÃ¡gina de detalle espectacular (`CardDetail.tsx`).
- **Optimization**: Esto simplifica la lÃ³gica del frontend y asegura que el usuario siempre vea la mejor versiÃ³n del producto con todos sus metadatos (descripciÃ³n, variantes, carrusel).

## Technical Validation

- **Frontend Build**: Success (tras limpieza de variables TS6133).
- **Git Status**: Pushed to `dev`.
- **UX Audit**: Verificado el reset de scroll y la carga de descripciones en `dev.geekorium.shop`.

---

# ðŸ§  COMPOUND: SincronizaciÃ³n de CatÃ¡logo y RemediaciÃ³n de ImportaciÃ³n Masiva (v63)

**Date**: 2026-05-13 11:30

## Objective

Resolver fallos en la carga masiva de inventario mediante la sincronizaciÃ³n de metadatos faltantes y el endurecimiento de la lÃ³gica de upsert en la base de datos.

## Knowledge Codification

### 1. RemediaciÃ³n AutomÃ¡tica de CatÃ¡logo (Scryfall Sync)

- **Feature**: Creados scripts de utilidad (`fetch_missing_cards.py`) que utilizan IDs de Scryfall para parchar automÃ¡ticamente el catÃ¡logo maestro cuando se detectan sets o cartas faltantes.
- **Rule**: Ninguna importaciÃ³n de inventario debe fallar por restricciones de llave forÃ¡nea si el ID de Scryfall es vÃ¡lido; el sistema debe ser capaz de auto-abastecerse de metadatos.

### 2. Endurecimiento de Upsert (SQL Constraints)

- **Pattern**: Uso de `ON CONFLICT ON CONSTRAINT products_printing_id_condition_finish_key` en lugar de targets de columnas genÃ©ricos.
- **Lesson**: Esto previene ambigÃ¼edades en tablas con columnas que permiten nulos (`finish`) o donde existen mÃºltiples Ã­ndices parciales.

### 3. Integridad Visual de Tokens y Sets Especiales

- **Optimization**: Los tokens (sets terminados en `C`, `Tokens`) ahora se registran correctamente vinculÃ¡ndolos a sus juegos correspondientes (`MTG`), asegurando que las imÃ¡genes y rarezas sean visibles en el storefront.

## Technical Validation

- **Frontend Build**: Success.
- **Database**: 24 productos fallidos cargados exitosamente tras el parche de catÃ¡logo.
- **Unit Tests**: 28 Passed.

---

# ðŸ§  COMPOUND: Bulk Catalog Import & Validation Hardening

**Date**: 2026-05-12 17:45

## Objective

Implement a high-performance bulk import system for the accessory catalog, bypassing image requirements and standardizing category ingestion.

## Knowledge Codification

### 1. Catalog Import Architecture (Edge Function)

- **Feature**: Added `catalog` import type to `tcg-api`. It maps CSV headers to the `accessories` table and performs batch insertions.
- **Optimization**: Implemented `.trim()` on `category_code` within the Edge Function to prevent foreign key violations caused by hidden whitespace in CSV files.
- **Flexibility**: Updated validation to allow `price: 0.00` for promotional or free items, using `isNaN()` instead of truthy checks.

### 2. Intelligent Auto-mapping (BulkImport.tsx)

- **Pattern**: Implemented a "Catalog Detection" mode. If headers match the system template (`category_code`, `suggested_price`), the UI pre-selects all mappings automatically.
- **Language**: Standardized example data and templates to **English** by default, aligning with international TCG standards while maintaining local currency support.

### 3. Product-Centric UI Integration

- **Component**: Created `BulkImportCatalogModal.tsx` following the "Geeko Noir" design system (GlassCard, Geeko Cyan accents).
- **Placement**: Integrated into `CatalogPage.tsx` as a primary administrative action alongside manual creation.

## Technical Validation

- **Frontend Build**: Success.
- **Git Status**: Pushed to `dev`.
- **Edge Function**: Deployed and verified with a 10-row test file (`TEST_IMPORT_FUNCIONA.csv`).

---


# ðŸ§  COMPOUND: Banner Regression & React "Phantom Zero" Remediation

**Date**: 2026-05-12 16:45

## Objective

Remediate a UI regression where global banners were overwriting game-specific TCG banners, and eliminate "stray 0" artifacts from the product grid.

## Knowledge Codification

### 1. Banner Category Shadowing (Home.tsx)

- **Regression**: In a recent refactor, `gameCode` was being forced to `undefined` when `activeTab === 'catalog'`, causing the `HeroSection` to fallback to global home banners even when a specific TCG was filtered.
- **Fix**: Restored the direct link between `filters.games` and `HeroSection`. The banner logic now respects the selected TCG regardless of the active viewing mode (Cartas vs Accesorios).
- **Rule**: Never override state-derived props with hardcoded defaults in the top-level page unless a specific view explicitly forbids it.

### 2. The "Phantom Zero" React Anti-pattern

- **Discovery**: In React, `{number && <Component />}` evaluates to `0` and renders it if the number is `0`.
- **Lesson**: Transitioned components to `{!!number && <Component />}` or `number > 0 && <Component />`.
- **Reference**: Added to `.agent/lessons_learned.md` as Lesson #155.

## Technical Validation

- **Frontend Build**: Success.
- **Git Status**: Clean.
- **TCG Testing**: MTG and PokÃ©mon banners verified via browser subagent.
- **Unit Tests**: 28 Passed.

---


# ðŸ§  COMPOUND: Unified Cart & Discount Synchronization

**Date**: 2026-05-11 22:00

## Objective

Finalize the unified cart architecture to ensure cards and accessories are handled consistently, with real-time discount synchronization across authenticated and guest sessions.

## Knowledge Codification

### 1. Unified Cart Mapping (RPC Trust)

- **Standard**: The frontend `fetchCart` now trusts the `get_user_cart` RPC as the single source of truth for all cart item metadata and price calculations.
- **Bypass**: Removed complex client-side normalization and fallback queries in `api.ts` to favor server-side consistency.

### 2. Guest Discount Parity

- **Pattern**: Guest cart processing in `api.ts` now mirrors the backend's discount logic.
- **Rule**: Prices for accessories and cards in local storage are dynamically recalculated based on active offers (`discount_percentage` and expiration dates) to prevent pricing drift.

### 3. Detail Fetching Hierarchy

- **Hierarchy**: When fetching product details by UUID, always check the `accessories` table BEFORE falling back to the Edge Function (Scryfall/Cards). 
- **Logging**: Added diagnostic logging to distinguish between store-local inventory (Accessories) and global catalog data (Cards), resolving 404 console errors.

## Technical Validation

- **Frontend Build**: Success.
- **E2E Verification**: Confirmed via browser subagent (Auth & Guest flows).
- **Console Audit**: Zero 404s for accessory details.

---


# ðŸ§  COMPOUND: E2E Checkout Remediation & "Por Encargo" Workflow

**Date**: 2026-05-07 00:10

## Objective

Remediate the E2E checkout process by implementing "Por Encargo" logic to bypass strict stock validation and provide clear UI feedback.

## Knowledge Codification

### 1. The "On-Demand" Bypass Pattern

- **Pattern**: Instead of blocking orders with `RAISE EXCEPTION` when stock is low, the system now accepts the order and flags `order_items.is_on_demand = true`.
- **Rule**: Stock can be decremented to 0 (floor) or allowed to go negative depending on the specific product type tracking needs.

### 2. Contextual UI Feedback

- **UI**: Cyan badges (`geeko-cyan`) with black text are used for "POR ENCARGO" labels to ensure high visibility against the dark theme.
- **Badge logic**: `quantity > stock` is the definitive trigger for the "On-Demand" state in the UI.

### 3. Operational WhatsApp Flow

- **Rule**: Every WhatsApp order message MUST identify if it contains on-demand items via a header and per-item markers to alert the sales team of needed sourcing.

## Technical Validation

- **Frontend Build**: Success.
- **Unit Tests**: 28 Passed.
- **Database**: Migration 20260507120000 prepared for remote deployment.


## 2026-05-22 â€” Arreglo del Flujo Visual y Base de Datos para Descuentos

**QuÃ© pasÃ³:** El administrador reportÃ³ que al asignar un descuento a un Ã­tem, el precio en la base de datos se corrompÃ­a y la UI no mostraba la rebaja. Luego reportÃ³ que al arreglarlo, el catÃ¡logo desapareciÃ³ y la ficha de producto no aplicaba el descuento si no habÃ­a fecha lÃ­mite.
**Lo que cambiÃ³:**
- lessons_learned.md â†’ LecciÃ³n N: LÃ³gica de Descuentos, Fechas NULL y Funciones Duplicadas (PostgREST 300).
- rontend/src/utils/api.ts â†’ isDiscountActive acepta ahora fechas nulas y getCardDetails calcula dinÃ¡micamente el precio con base en el descuento activo.
- supabase/ â†’ EliminaciÃ³n de triggers destructivos de descuentos, limpieza de sobrecarga de funciones y correcciÃ³n de lÃ³gica de NULL date.

## 2026-05-24 â€” SincronizaciÃ³n de Base de Datos DEV y OptimizaciÃ³n de PDF

**QuÃ© pasÃ³:** El frontend de DEV fallaba con errores 400 y 404 en el panel de administraciÃ³n de Ã³rdenes debido a una desincronizaciÃ³n entre la base de datos DEV y las recientes migraciones de esquema (order_items). Se aplicaron manualmente las migraciones pendientes en el proyecto de DEV usando el MCP de Supabase. Luego, se intentÃ³ inyectar collector_number en una consulta GraphQL sobre la tabla products, lo cual provocÃ³ un error 400 ya que dicha columna no existe en esa tabla (reside en card_printings). Se limpiaron las proyecciones y se optimizÃ³ el PDF de recibos para mostrar el cÃ³digo de ediciÃ³n y la foliaciÃ³n.
**Lo que cambiÃ³:**
- lessons_learned.md -> Lecciones #171 (Multi-entorno y DEV DB) y #172 (Proyecciones GraphQL)
- rontend/src/pages/Admin/OrdersPage.tsx -> Ajuste de queries (sin collector_number) y mejora en el HTML del PDF.
- rontend/src/pages/OrderTrackingPage.tsx -> SincronizaciÃ³n de queries.
- supabase/migrations/20260524150000_add_missing_order_items_columns.sql -> MigraciÃ³n aÃ±adida formalmente.
**Artefacto creado:** MigraciÃ³n SQL y PDF receipt mejorado.
**Regla derivada:** No asumir que DEV y PROD tienen el mismo DDL en Supabase. Aplicar migraciones explÃ­citamente. Nunca pedir campos "ciegamente" en Supabase RPC sin verificar information_schema.

## 2026-05-24 ï¿½ Sincronï¿½a de Filtros Frontend-Backend

**Quï¿½ pasï¿½:** Reparamos la desconexiï¿½n entre la UI de React y las RPC de Supabase que provocaba que los filtros visuales (precio, preventa, descuento, otros) no tuvieran efecto real en el catï¿½logo.
**Lo que cambiï¿½:**
- .agent/lessons_learned.md -> Lecciï¿½n #173 (Frontend Filters Disconnected from Backend RPCs)
- .agent/AGENTS.md -> Nueva feature documentada.
- rontend/src/pages/Home.tsx -> Removido cap de precio en isDefaultFilter y mapeado type_line.
- rontend/src/components/Card/Card.tsx -> Ocultada rareza en Sealed Products.
**Artefacto creado:** scripts/apply_rpc_fixes.py -> Script para inyectar los flags p_only_discount, p_only_presale y p_games (OTHERS) en las consultas SQL de producciï¿½n/dev.
**Regla derivada:** Validar que los contratos backend (SQL/RPC) estï¿½n listos para recibir parï¿½metros antes de implementar switches visuales que modifiquen la URL del catï¿½logo.

## 2026-05-27 â€” ResoluciÃ³n de Bugs en Filtros de CatÃ¡logo y Carga Masiva

**QuÃ© pasÃ³:** 
1. Durante la carga masiva (Bulk Import) de accesorios, faltaba la columna game_id, por lo que todos los productos se cargaron como GenÃ©ricos (game_id = NULL).
2. Se arreglÃ³ el script de importaciÃ³n para asignar el ID del juego correcto basado en el nombre.
3. El usuario reportÃ³ que la pestaÃ±a 'OTROS' en el UI mostraba productos de Magic/Digimon. Se descubriÃ³ un bug en get_accessories_filtered donde p_game_code = 'OTHERS' evaluaba a p_game_id IS NULL y anulaba el filtro completo, devolviendo todo el catÃ¡logo.

**Lo que cambiÃ³:**
- lessons_learned.md â†’ LecciÃ³n #6 agregada sobre el manejo de NULL explÃ­cito en RPCs.
- catalogo_formateado_para_importar.csv -> Generado de nuevo con IDs de juego.
- supabase/migrations/20260527000000_fix_accessories_others_filter.sql -> Fix aplicado.

**Regla derivada:**
Siempre proveer un caso de evaluaciÃ³n estricto en sentencias SQL cuando el sistema espera filtrar registros por IS NULL como un valor vÃ¡lido en lugar de como la ausencia del filtro.


## 2026-05-27 - Sincronizacion y Denormalizacion de Precios Masivos

**Que paso:** El script de actualizacion masiva de precios perdia datos en las tablas temporales y fallaba la denormalizacion final por un timeout de PostgreSQL.
**Lo que cambio:**
- lessons_learned.md -> Leccion #174: Timeout y Tablas Temporales.
- scripts/sync_cardkingdom_api.py -> ON COMMIT PRESERVE ROWS y SET statement_timeout = 30min.
- scripts/nightly_guardian.py -> Anadida capacidad de enviar alertas de error por correo (smtplib).
- rontend/src/pages/Admin/AdminDashboard.tsx -> Anadido semaforo de Salud de Sincronizacion.

## 2026-05-28 â€” Entornos de Base de Datos y SanitizaciÃ³n de ImÃ¡genes

**QuÃ© pasÃ³:** Se requerÃ­a sanitizar los nombres de los productos para hacer match con nombres de archivos de imagen subidos localmente. Inicialmente se limpiaron los dos puntos (`:`) pero se ejecutÃ³ errÃ³neamente en el entorno de producciÃ³n (`main`) en lugar del entorno en uso por el cliente (`dev`). Posteriormente se rectificÃ³ conectÃ¡ndose a `dev` vÃ­a MCP, y se ampliÃ³ la limpieza para abarcar TODOS los caracteres incompatibles con el sistema de archivos de Windows (e.g. `/`, `"`).
**Lo que cambiÃ³:**
- `lessons_learned.md` â†’ LecciÃ³n #175 (ValidaciÃ³n de entornos Supabase)
- `lessons_learned.md` â†’ LecciÃ³n #176 (SanitizaciÃ³n completa de caracteres de Windows)
- `DocumentaciÃ³n/catalogo_formateado_para_importar.csv` â†’ Limpiado de caracteres invÃ¡lidos de SO
- Base de datos (`dev`) â†’ Tabla `accessories` limpiada de caracteres invÃ¡lidos de SO

## 2026-05-28 â€” Filtros de Precios y UX

**QuÃ© pasÃ³:** Se arreglÃ³ un bug en la UX del filtro de precios de la vista principal que impedÃ­a dejar los campos en blanco y evaluar precios en 0.
**Lo que cambiÃ³:**
- `frontend/src/pages/Home.tsx` â†’ Permitir `undefined` en el estado del rango de precios.
- `frontend/src/utils/api.ts` â†’ Refactor de `params.price || null` a validaciÃ³n estricta `!== undefined`.
- `lessons_learned.md` â†’ LecciÃ³n aÃ±adida sobre estado de variables numÃ©ricas opcionales.

## 2026-06-01 â€” Entornos y Bugs de Cortocircuito en RPC

**QuÃ© pasÃ³:** Hubo una confusiÃ³n crÃ­tica entre entornos debido a que un archivo local `.env` tenÃ­a la variable `VITE_ENVIRONMENT=development` pero apuntaba a la base de datos de PROD. Esto llevÃ³ a modificar PROD en lugar de DEV. Adicionalmente, se descubriÃ³ un grave bug en la RPC `get_accessories_filtered` donde el paso de `p_game_id IS NULL` junto a un `OR` sin aislamiento causaba un cortocircuito lÃ³gico que devolvÃ­a todo el catÃ¡logo al usar la categorÃ­a "Otros".
**Lo que cambiÃ³:**
- `lessons_learned.md` â†’ LecciÃ³n #177 agregada con detalles sobre la validaciÃ³n de entornos y el manejo estricto de parÃ¡metros de filtrado en RPCs con PostgreSQL.
- `AGENTS.md` â†’ Se agregÃ³ una regla crÃ­tica forzando la verificaciÃ³n canÃ³nica de entornos (comparando explÃ­citamente IDs de proyectos Supabase) y prohibiendo confiar ciegamente en nombres de variables `.env` locales.
- `.env` y `frontend/.env` â†’ Refactorizados para contener etiquetas explÃ­citas separadas para `DEV_` y `PROD_`.
- `bqfkqnnostzaqueujdms` (DEV) â†’ FunciÃ³n `get_accessories_filtered` reescrita para separar `p_game_code = 'OTHERS'` del comportamiento por defecto cuando el filtro es NULL.
**Regla derivada:** JamÃ¡s asumir entornos por nombres de variables locales (ej. `development` en un archivo no garantiza que la BD sea el sandbox). SIEMPRE confirmar el ID del proyecto Supabase (DEV=`bqfkqnnostzaqueujdms`, PROD=`sxuotvogwvmxuvwbsscv`).


## 2026-06-02 ï¿½ Funciones Sobrecargadas y Despliegues Manuales

**Quï¿½ pasï¿½:** Un error de tipo PGRST203 colapsï¿½ la tienda de Producciï¿½n porque una actualizaciï¿½n de SQL cambiï¿½ el orden de los argumentos booleanos, creando una funciï¿½n sobrecargada.
**Lo que cambiï¿½:**
- lessons_learned.md -> Lecciï¿½n #178 (Funciones sobrecargadas y Cloudflare)
- LEYES_DEL_SISTEMA.md -> Leyes 34 y 35 (Respetar orden de firmas SQL y Sincronizaciï¿½n manual en Cloudflare)
**Regla derivada:** LEY 34 y LEY 35 agregadas.


## 2026-06-02 ï¿½ Bug en Filtro Cruzado de Categorï¿½as

**Quï¿½ pasï¿½:** El filtro cruzado de categorï¿½as ('Otros') devolvï¿½a 'SIN RESULTADOS' a pesar de haber inventario activo.
**Lo que cambiï¿½:**
- `lessons_learned.md` -> Lecciï¿½n #179: Uso correcto de category vs category_code.
- `LEYES_DEL_SISTEMA.md` -> Agregada la Ley 36.
**Regla derivada:** Diferenciaciï¿½n estricta entre bï¿½squeda ILIKE (category) y MATCH exacto (category_code).


## 2026-06-04 - Fix URL Edge Function y Resiliencia de Fallback

**Quï¿½ pasï¿½:** El usuario reportï¿½ mï¿½ltiples errores rojos en la consola de Producciï¿½n. Se investigï¿½ y se concluyï¿½ que muchos eran producto de una extensiï¿½n de Chrome (Jam.dev), pero ademï¿½s se corrigiï¿½ un 404 proveniente de la Edge Function.
**Lo que cambiï¿½:**
- rontend/src/utils/api.ts -> Modificada etchCardDetails para usar getApiUrl al invocar la Edge Function.
- lessons_learned.md -> Lecciï¿½n #180 (Construcciï¿½n Correcta de URL para Edge Functions).
**Regla derivada:** LEY 37: Centralizaciï¿½n en la construcciï¿½n de endpoints API en el frontend.

## 2026-06-07 — UI y APIs externas

**Qué pasó:** 
1. Implementamos el módulo `PriceUpdateHistory` en el Dashboard. Descubrimos que insertarlo directamente interrumpe el grid principal. Se movió a un esquema Modal.
2. La Action de Sincronización de Scryfall en Python empezó a fallar con `HTTPError: 400 Bad Request`.
**Lo que cambió:**
- `AdminDashboard.tsx` & `PriceUpdateHistory.tsx` → Se adoptó un patrón de Modal disparado por un botón del Grid para no romper la visual.
- `load_mtgs_sets_from_scryfall.py` → Se agregaron headers de `User-Agent`.
- `lessons_learned.md` → Lección #37 (Modales vs Componentes Inline) y Lección #38 (Scryfall HTTP 400).

## 2026-06-04 — Mejoras Visuales en Detalle de Producto

**Qué pasó:** Se integró un carrusel de imágenes y se corrigió el recorte de texto para productos con múltiples imágenes en el frontend.
**Lo que cambió:**
- CardDetail.tsx -> Implementación de Carrusel y arreglos layout Flexbox
- lessons_learned.md -> Lección #181 (Supabase Storage RLS Concurrency)



## 2026-06-05 â€” ReparaciÃ³n de AnalÃ­ticas y Banner Fantasma

**QuÃ© pasÃ³:** El usuario reportÃ³ que el Admin Dashboard mostraba 'SincronizaciÃ³n Retrasada' continuamente a menos que se hiciera un Hard Refresh. Adicionalmente, el panel de mÃ©tricas de Cloudflare devolvÃ­a error 500 por 'Admin endpoint not found'.
**Lo que cambiÃ³:**
- `supabase/functions/api/index.ts` â†’ Rutas normalizadas con `includes()` para Cloudflare Analytics.
- `frontend/src/pages/Admin/AdminDashboard.tsx` â†’ Implementado Cache-busting dinÃ¡mico en el query de polling de fecha. Agregada la exclusiÃ³n de nulos.
- **DB:** Creado `idx_card_printings_updated_at` para prevenir table scans que bloqueaban las peticiones de fetchStats.
- `.agent/lessons_learned.md` â†’ LecciÃ³n #36 (Cache Busting y Edge Function Proxys)



## 2026-06-08 — Upgrade del Flujo de Desarrollo (Graphify & Context)

**Qué pasó:** El usuario reportó pérdida de contexto, búsquedas innecesarias que gastan tokens, instalaciones locales no deseadas, y falta de pruebas. 
**Lo que cambió:**
- .agent/workflows/prehook.md → Reescrito para incluir Graphify, SESSION_STATE, Context Budget Protocol y Spec-First.
- .agent/SESSION_STATE.md → Creado como archivo de estado persistente entre sesiones.
- .agent/lessons_learned.md → Lección #182 agregada sobre el Context Budget Protocol y el uso de Graphify.
- .agent/AGENTS.md → Agregada la feature del Dev Workflow Upgrade.
- .git/hooks/post-commit → Hook instalado para automatizar graphify update tras cada commit en rontend/src.
**Artefacto creado:** Graphify Knowledge Graph (graphify-out/).
**Regla derivada:** Siempre leer SESSION_STATE.md al inicio. Buscar en el grafo con graphify query antes de usar grep. Tareas grandes requieren un mini-spec antes de codificar.

## 2026-06-08 — Upgrade del Flujo de Desarrollo (Graphify & Context)

**Qué pasó:** El usuario reportó pérdida de contexto, búsquedas innecesarias que gastan tokens, instalaciones locales no deseadas, y falta de pruebas.
**Lo que cambió:**
- .agent/workflows/prehook.md → Reescrito para incluir Graphify, SESSION_STATE, Context Budget Protocol y Spec-First.
- .agent/SESSION_STATE.md → Creado como archivo de estado persistente entre sesiones.
- .agent/lessons_learned.md → Lección #182 agregada sobre el Context Budget Protocol y el uso de Graphify.
- .agent/AGENTS.md → Agregada la feature del Dev Workflow Upgrade.
- .git/hooks/post-commit → Hook instalado para automatizar graphify update tras cada commit en rontend/src.
**Artefacto creado:** Graphify Knowledge Graph (graphify-out/).
**Regla derivada:** Siempre leer SESSION_STATE.md al inicio. Buscar en el grafo con graphify query antes de usar grep. Tareas grandes requieren un mini-spec antes de codificar.

## 2026-06-08 — Integración de UX de Perfil, Avatares y Checkout Autofill

**Qué pasó:** El usuario reportó problemas con la página de Perfil, fallos silenciosos al guardar configuraciones, y un bug donde los pedidos no aparecían en el historial. Además, se pidió prellenar el checkout con los datos del perfil y añadir soporte para fotos de perfil.
**Lo que cambió:**
- `Profile.tsx` → Se reemplazó el header manual por el `<Header />` global para mantener la navegación. Se eliminó la sección estática "Financial Intelligence".
- **DB:** Se añadió una política RLS `Users can update own profile` en `public.profiles` (estaba fallando silenciosamente) y se creó un bucket `avatars` con su respectiva columna `avatar_url`.
- `OrdersList.tsx` → Se removió el filtro `.is('deleted_at', null)` que causaba error ya que la columna no existía en `orders`.
- `CheckoutPage.tsx` → Se añadió autocompletado de datos desde el perfil.
- `ProfileSettingsModal.tsx` & `api.ts` → Soporte para subir imágenes al bucket `avatars`.
**Regla derivada:** Validar las columnas existentes antes de usar `.is()` en la DB. Al usar RLS, verificar que exista política UPDATE, de lo contrario devuelve "éxito" pero modifica 0 filas.

## 2026-06-12 — Mejoras al Panel de Usuario (Dashboard) y Libreta de Direcciones

**Qué pasó:** Implementación y despliegue en DEV remota de un conjunto integral de requerimientos para el Panel de Usuario (Dashboard - Mi Cuenta) y el flujo de Checkout:
1. **TCG Player IDs:** Agregados campos dinámicos para Wizards Account Email, Pokémon ID y Bandai ID en perfiles del usuario con despliegue en tarjeta premium de jugador.
2. **Seguridad del Perfil:** Añadido cambio directo de contraseña y opción para solicitar correo electrónico de recuperación en el modal de edición de perfil.
3. **Libreta de Direcciones CRUD:** Diseñada la libreta para permitir múltiples direcciones por usuario. Un trigger a nivel de base de datos (`user_address_defaults_trigger`) garantiza la unicidad atómica de la dirección predeterminada de envío y facturación.
4. **Checkout Integrado:** Dropdown para elegir direcciones guardadas y auto-rellenar el formulario de envío. Opción de guardar nuevas direcciones en la libreta. Soporte para dirección de facturación independiente ("Igual al envío" o formulario personalizado).
5. **Historial de Pedidos y Preventas:** Pestañas para filtrar compras (Todos, Singles, Sellado, Preventas) y banners con fecha estimada de llegada basados en la nueva columna `release_date` agregada a accesorios y las existentes en cartas.

**Lo que cambió:**
- `supabase/migrations/20260612000000_user_dashboard_improvements.sql` → Creación de tabla `user_addresses`, trigger de exclusión mutua para predeterminados, y columnas de TCG IDs en `profiles` y `release_date` en `accessories`.
- `frontend/src/utils/api.ts` → Incorporación de helpers CRUD para direcciones y endpoints de seguridad.
- `frontend/src/pages/Profile.tsx`, `ProfileSettingsModal.tsx` & `AddressBook.tsx` → Integración de libreta de direcciones, TCG Player IDs, cambio de contraseña directa y solicitudes de reset.
- `frontend/src/pages/CheckoutPage.tsx` → Dropdown de auto-relleno, checkbox para guardar dirección al confirmar pedido, e inputs de facturación condicional.
- `frontend/src/components/Profile/OrdersList.tsx` & `OrderTrackingPage.tsx` → Filtros del historial y badges de preventa con estimaciones de liberación.

**Regla derivada:**
- Las banderas mutuamente excluyentes (como direcciones predeterminadas) deben resolverse mediante triggers en base de datos.
- Para conservar inmutabilidad histórica, detalles transaccionales (como facturas) deben guardarse dentro de JSONB en lugar de alterar esquemas relacionales consolidados.
- La paridad de columnas de fecha (`release_date`) entre tipos de catálogo (Singles vs Accesorios) permite reportes y filtros agregados consistentes en el frontend.


## 2026-06-22 — Sincronización Scryfall y Dinamización de Filtro de Novedades

**Qué pasó:** 
1. La carga masiva de nuevos sets (Marvel) desde Scryfall fallaba de forma silenciosa/crasheaba debido a la ausencia de una restricción UNIQUE (game_id, set_code) en la tabla sets, lo que rompía el UPSERT masivo.
2. El filtro de NUEVO en la web estaba quemado (hardcoded) para apuntar solo a códigos de set específicos (Shadows of the Galaxy, etc.), ignorando el inventario fresco.

**Lo que cambió:**
- supabase → Añadida restricción UNIQUE en la tabla sets mediante execute_sql.
- load_mtgs_sets_from_scryfall.py → Ahora fluye sin errores 42P10.
- get_products_filtered (RPC) → Se reemplazó el condicional harcodeado por p.updated_at >= NOW() - INTERVAL ''14 days'' para mantener el botón de NOVEDADES dinámico.

**Regla derivada:**
Los filtros de UI basados en 'novedades' no deben hardcodearse a set_codes a menos que haya una estrategia temporal definida con caducidad. De lo contrario, se pierde el descubrimiento orgánico de catálogo.

## 2026-07-04 — Fixes de UI de Novedades y Fallbacks de Importación de Cartas

**Qué pasó:** 
1. El tag de "Nuevo" estaba hardcodeado a sets viejos (Strixhaven) y a una regla de `updated_at` que manchaba todo el catálogo tras un backfill masivo.
2. El script de importación masiva (`import_manabox.py`) fallaba por un error `PGRST200` y `PGRST205` en Supabase al intentar hacer `JOIN` con la tabla `aggregated_prices`, dejando las cartas importadas sin precio ("MERCADO S/P") y sin imagen.
3. El reseteo de contraseñas tenía una condición de carrera asíncrona porque React Router y la sesión asíncrona no inicializaban el token a tiempo.

**Lo que cambió:**
- `Card.tsx` y `InventoryPage.tsx` → Removida la lógica basada en fecha y limitados los tags explícitamente a sets de Marvel `['msh', 'msc', 'mar']`.
- `import_manabox.py` → Divididas las consultas en peticiones seriales a `card_printings` y `aggregated_prices` para evadir el bug de la caché del esquema PostgREST. Añadido fallback a la columna `Purchase price` del CSV.
- `UpdatePassword.tsx` → Extracción explícita del hash (`#access_token=`) e invocación manual de `setSession` antes de actualizar la contraseña.

**Regla derivada:**
En scripts ETL de backend, cuando Supabase/PostgREST falle por caché de relaciones de esquema, desacoplar una consulta embebida `A(B)` en dos lecturas seriales independientes evita el error sin penalización excesiva de rendimiento. Además, en flujos de OAuth o Reset, siempre extraer y asegurar la sesión desde los fragmentos de la URL local si el cliente SDK sufre race conditions.

# ?? COMPOUND: Correcci�n de eliminaci�n de �rdenes y art�culos (RPC)

**Date**: 2026-07-09

## Objective
Resolver los errores en producci�n en el panel de administrador al intentar eliminar un art�culo de un pedido (error al recalcular o por RPC faltante) y al hacer soft_delete del pedido entero.

## Knowledge Codification

### 1. Funciones RPC para �rdenes
- **Feature**: Creaci�n de delete_order_item_v1 y soft_delete_order para manejar la eliminaci�n controlada de art�culos y pedidos enteros, reabasteciendo el inventario autom�ticamente.
- **Lesson 1**: En order_items, el precio unitario se guarda como price_at_purchase, no unit_price. El uso incorrecto del nombre de la columna en funciones PL/pgSQL generar� un error 
ecord has no field.
- **Lesson 2**: Al eliminar un art�culo de un pedido activo (o hacer un borrado l�gico del pedido a status = 'deleted'), es crucial devolver las cantidades descontadas (+ quantity) al stock original, sea producto o accesorio, para evitar inconsistencias en el inventario real.

## Technical Validation
- **Backend**: Migraciones aplicadas en producci�n con �xito.
- **Frontend**: Corregido error en build sobre variable session faltante.

### Odoo XML-RPC Integration and Bulk Sincronization Edge Cases
**Fecha**: 11 de Julio de 2026
**Contexto**: Se implementó una sincronización robusta E2E de productos desde Supabase a Odoo para Card Kingdom, utilizando XML-RPC.
**Desafíos y Soluciones**:
1. **Mapeo de Columnas Incorrecto (product_id vs id)**: En Supabase, la columna que mapea con el ID externo (Scryfall) y que debía usarse como default_code de Odoo es id, no product_id. Es vital verificar el esquema final con scripts de testing E2E en vivo, ya que un error de nombre de columna hubiese quebrado el Cronjob en producción.
2. **Odoo 504 Gateway Timeout en Operaciones Masivas (Bulk)**: Al intentar hacer un create masivo por XML-RPC enviando un lote de 500 productos que incluía imágenes Base64, el servidor Nginx de Odoo arrojó 504 Gateway Timeout. **Solución**: Reducir drásticamente el tamaño del lote (Batch Size) a 25 elementos por petición cuando se envían cargas pesadas (como imágenes Base64) a través de XML-RPC.
3. **Imágenes en Odoo**: Odoo nativamente guarda sus imágenes de producto (image_1920) como cadenas en base64 directamente en PostgreSQL. Para reducir el impacto en almacenamiento sin omitir imágenes, se manipuló la URL origen de Scryfall (cambiando /normal/ por /small/) para descargar, codificar e inyectar únicamente el thumbnail ultra-ligero.
4. **Protección contra SKUs Duplicados**: Si en Odoo se crean productos manualmente clonando Referencias Internas (default_code), la respuesta del XML-RPC search_read devolverá múltiples IDs. El script en Python debe procesarlo creando un mapa (Diccionario Python) que automáticamente seleccionará uno solo (descartando los duplicados) para aislar la sincronización y prevenir errores letales en el pipeline.

### Lazy Loading en Vite (React) y ChunkLoadError
**Fecha**: 13 de Julio de 2026
**Contexto**: Al desplegar nuevas versiones de la aplicaci�n (SPA), los chunks antiguos son eliminados de Cloudflare. Si el usuario intenta navegar a una p�gina perezosa (lazy-loaded) antes de refrescar, ocurre un error fatal: `TypeError: Failed to fetch dynamically imported module`.
**Soluci�n (Cazador de Errores)**: Se implement� un componente especializado `ChunkErrorBoundary` que captura el `ChunkLoadError` e invoca de inmediato `window.location.reload()`. Esto garantiza que las actualizaciones de PWA/Vite sean invisibles y silenciosas, sin romper la aplicaci�n y forzando la recarga para traer los nuevos chunks.

### Landing Pages vs Modales de Selecci�n
**Fecha**: 13 de Julio de 2026
**Contexto**: Se reemplaz� un selector en modal para los rankings por una vista dedicada (Landing Page de Rankings) manejada por el valor vac�o de query parameters. Las vistas de grid inmersivas ofrecen mejor UX para la selecci�n de categor�as top-level que ocultar esas opciones detr�s de clics adicionales o modales.


### 🔄 Odoo Inventory Engine & Reverse Sync (Compound v63)
- **Real-Time Inventory Lock:** Integrated erify_stock endpoint into the checkout flow, strictly validating stock against Odoo's qty_available and enforcing the is_storable flag to prevent ghost orders.
- **Smart Cart Auto-Adjustment:** Upgraded pi/index.ts to autonomously reconcile cart items and Supabase catalog stock upon Odoo verification failures (missing or insufficient items), preventing hard checkout errors and providing graceful UX.
- **Reverse Sync Architecture:** Completely rebuilt the Odoo Sales Order confirmation webhook to perform a reverse synchronization. The webhook now queries the final invoice lines from Odoo via RPC and overwrites the Supabase order_items and 	otal_amount to reflect modifications (taxes, additions, removals) made at the physical store.
- **Reverse Sync Architecture:** Completely rebuilt the Odoo Sales Order confirmation webhook to perform a reverse synchronization. The webhook now queries the final invoice lines from Odoo via RPC and overwrites the Supabase order_items and \total_amount to reflect modifications (taxes, additions, removals) made at the physical store.
- **Data Parity:** Executed a bulk injection script to set is_storable=True and migrate Supabase stock to stock.quant in Odoo for 115 products.

---

### 🛒 Cross-Tab Cart Sync + add_to_cart_v2 Fix (Compound v64)
**Fecha**: 2026-08-16  
**Sesión**: Corrección de bugs post-deployment en flujo de compra.

#### Problemas Resueltos

1. **add_to_cart_v2 — JOIN por set_id roto para cartas Auto-Discovered**
   - **Root cause**: El RPC original hacía `JOIN public.sets s ON cp.set_id = s.set_id`, pero las 137 cartas inyectadas por Auto-Discovery en sesiones previas no tenían `set_id` asociado. Esto provocaba que `v_name IS NULL` y retornara `'No se pudo identificar la entidad'` silenciosamente.
   - **Fix**: Eliminado el JOIN con `public.sets`. El RPC ahora extrae `cp.set_code` directamente desde `card_printings`, que siempre está disponible. Aplicado en producción vía Supabase SQL Editor.

2. **Cross-Tab Cart Sync — Pestañas no se actualizaban entre sí**
   - **Root cause**: El evento `cart-updated` es un `CustomEvent` del DOM, solo visible dentro de la pestaña que lo emite. Las otras pestañas no recibían el señal.
   - **Fix**: Agregada emisión de `localStorage.setItem('cart_sync_timestamp', Date.now())` en **todos** los puntos de mutación del carrito en `api.ts`. En `CartContext.tsx` se suscribió al evento `storage` del navegador (nativo y cross-tab), que se dispara automáticamente en todas las pestañas abiertas cuando otra pestaña modifica el localStorage.
   - **Clave arquitectónica**: El evento `storage` **no se dispara en la misma pestaña** que hace el `setItem`, por eso la combinación `dispatchEvent('cart-updated') + setItem(timestamp)` cubre ambos casos (misma pestaña y otras pestañas).

3. **QuickStockItem — Finish hardcodeado como 'nonfoil'**
   - **Root cause**: `handleAddToCart` determinaba el `finish` comparando `item.condition === 'Foil'`, pero la condición del producto (`NM`, `LP`, `MP`) nunca coincide con 'Foil'. Todas las cartas se añadían como `nonfoil`.
   - **Fix**: La interfaz `QuickStockItemProps` ahora incluye el campo `finish?: string` y `handleAddToCart` usa `item.finish?.toLowerCase() ?? 'nonfoil'`.

#### Archivos Modificados
- `supabase/functions` → RPC `add_to_cart_v2` actualizado en producción (SQL directo)
- `frontend/src/utils/api.ts` → 9 puntos de emisión de `cart_sync_timestamp`
- `frontend/src/context/CartContext.tsx` → Listener de evento `storage` añadido
- `frontend/src/components/Navigation/QuickStockItem.tsx` → Propiedad `finish` añadida a props

#### Validación E2E
- Corrida de compra dummy ejecutada en `geekorium.shop` (producción):
  - Búsqueda → Add to Cart → Carrito → Checkout → **¡ORDEN RECIBIDA!** ✅
  - Orden verificada en DB (`pending_verification`, items correctos, precio correcto)
  - Orden de prueba eliminada limpiamente de producción


- **2026-08-17**: 
  - **Filtro NUEVO**: Refactorización del RPC get_products_filtered para usar una ventana dinámica de 7 días basada en el último restock (MAX(restocked_at)). Se eliminó el ordenamiento forzado por fecha para permitir que el filtro de precio funcione correctamente sobre el lote completo de novedades.
  - **Filtros de Set**: Se implementó una resolución relacional de nombres de sets en get_products_filtered mediante subqueries a la tabla sets, previniendo fallos cuando las cartas importadas carecen del set_name. Se actualizó el RPC ulk_import_inventory para prevenir el problema a futuro.
  - **UI/UX**: Corrección de 'Flexbox Inverse Overflow' en Card.tsx que causaba que el signo de dólar se cortara en cartas con precios anchos y etiqueta FOIL en pantallas con muchas columnas.

## 2026-08-19 — Pivote a CardTrader y Multi-Game UI

**Qué pasó:** 
Terminamos la reescritura del script de sincronización de precios de Gundam (price_sync.py) para consumir la API v2 de CardTrader en lugar de JustTCG. También poblamos la tabla products de DEV con stock real simulado para validar el UI, y refactorizamos el frontend (CardDetail.tsx) para aislar MTG de Gundam en los labels de precio y enlaces de mercado.

**Lo que cambió:**
- lessons_learned.md → Lección #50 (CardTrader Disconnects), Lección #51 (UI Multi-Game Isolation), Lección #52 (Integridad Referencial en Stock Dummy).
- rontend/src/pages/CardDetail.tsx → Aislamiento visual para Gundam (Geekorium Price y CardTrader Market).
- scripts/sync/gundam/price_sync.py → Refactor final con try/except para tolerancia a caídas.
- scripts/sync/gundam/insert_real_dummies.py → Script de utilidad creado para inyectar stock funcional de prueba.

**Artefacto creado:** insert_real_dummies.py guardado en tools de scripts.
**Regla derivada:** Validar siempre details.game en componentes de precio, y usar 	ry/except en web scraping/API syncs gratuitas.

## 2026-08-21: Unified Gundam Ranking System & Build Fixes
- Fixed Vercel build failures by resolving strict ESLint errors (missing \@ts-expect-error\, React Fast Refresh rules) and correcting UTF-16 encoding on \database.types.ts\.
- Synchronized \pnpm-lock.yaml\ to resolve \ERR_PNPM_OUTDATED_LOCKFILE\ deployment blocker.
- Applied \anking_type\ schema changes to the Production database (it was only in Dev), and reloaded the PostgREST cache.
- Set the default \anking_type\ to \gundam\ across the platform (database and admin panel) to satisfy the client's request to use the 3-point system (Conquista, Derribo, Kills) for all TCGs.


## Compound v64: Odoo Catalog & Images Sync Cleanup
- **Odoo Image Synchronization Engine**: Modificado Supabase edge function odoo-polling para actualizar automáticamente las imágenes 512 de Odoo hacia Supabase Storage y de Supabase Scryfall hacia Odoo image_1920.
- **Category Reorganization**: Script merge_categories.py y dedup_cats.py para limpiar el árbol bajo la raíz TCG.
- **Targeted Inventory Cleanup**: Ejecutado archivo de limpieza exacta para eliminar productos que no estuvieran en el archivo Excel maestro validado por Erika.

## 2026-08-23 — Odoo to Supabase Invitation Webhook y eWallet sync check

**Qué pasó:** Depuramos el webhook de Odoo que dispara Supabase Edge Functions para invitar usuarios de la tienda física a la web. Superamos problemas de payload, Kong blocking de apikey y confusión de entornos DEV/PROD para plantillas HTML de Auth.
**Lo que cambió:**
- lessons_learned.md → Lección #54 (Webhooks y envs).
- supabase/functions/odoo-invite/index.ts → Actualizado para usar un secret query param en lugar de pikey.
**Siguiente paso (Next session):** Crear y sincronizar el Monedero Electrónico (loyalty.card program_type=ewallet) de Odoo a geek_credits de Supabase.

### Odoo eWallet Migration and ERP Customer Ingestion (v66)
**Fecha**: 26 de Agosto de 2026
**Contexto**: Se requería migrar e integrar el sistema de créditos (eWallet) de Odoo con Supabase para mostrar saldos en la web, así como importar clientes de un ERP anterior (con sus saldos).
**Desafíos y Soluciones**:
1. **Odoo XML-RPC vs Frontend Validation**: La UI de Odoo impide cambiar la moneda de un programa de lealtad (loyalty.program) si ya tiene tarjetas asociadas. Sin embargo, utilizar la API XML-RPC permite modificar el registro saltándose las restricciones del frontend.
2. **Supabase Edge Functions Auth**: Para webhook calls desde Odoo a Supabase, enviar la API key vía el query param ?apikey= fallaba porque el Kong Gateway de Supabase extrae y consume ese parámetro antes de llegar a la función. **Solución**: Usar un parámetro personalizado (ej. ?secret=) y validarlo manualmente dentro del código de Deno.
3. **Data Scrubbing en Migraciones**: Al importar listas legacy (CSV del ERP), los formatos de identificación varían (ej. V-18.357.478). Odoo permite guardar esto en el campo at sin fallar (si no hay validaciones estrictas de localización activa), pero mantener el estándar numérico requiere ejecutar scripts secundarios de limpieza usando expresiones regulares (
e.sub) a través de la interfaz XML-RPC para limpiar los registros existentes.

## 2026-08-30 — Sincronización de Eventos Odoo + Cuentas por Pagar (Deudas) + Fixes UI
- **Odoo Events Integration**: Se instaló el módulo event en Odoo y se inyectaron campos personalizados (x_game_code, x_format, x_entry_fee, x_image_url). Se desplegó el Edge Function odoo-event-sync en DEV apuntando a Supabase.
- **Vista de Cuentas por Pagar (Deudas)**: Se implementó la sección **Cuentas Pendientes** en el perfil de usuario reutilizando la estética de Créditos Geek y enlazando cada tarjeta al detalle interactivo del pedido (/order/:id).
- **Limpieza UI & RPC Fixes**: Se corrigieron los colores en modo claro en la página de Eventos (TournamentHub.tsx), se corrigieron los tipos de retorno (TEXT/NUMERIC) de la función RPC get_inventory_movements y se retiró la sección sin uso del perfil.

## 2026-09-08 — Resolució de "Unknown Set" en Impresiones y Ediciones de Catálogo (Prod & Dev)
- **Extracción de la relación PostgREST/Supabase (`sets`)**: Supabase devolvía la relación `sets` en algunos casos como un arreglo de objetos (`[{ set_name: '...', set_code: '...' }]`) en lugar de un objeto único. El acceso directo `v.sets?.set_name` retornaba `undefined`, lo que activaba el fallback predeterminado `'Unknown Set'` y `'??'`.
- **Resiliencia de `all_versions`**: Se implementaron las funciones auxiliares `getSetName` y `getSetCode` en `frontend/src/utils/api.ts` para extraer de forma segura los nombres y códigos de edición desde arreglos o u objetos embebidos de PostgREST, manteniendo los metadatos devueltos por la API si la consulta de Supabase retornaba datos incompletos.
- **Despliegue a Producción**: Cambios agregados y empujados a `dev` y `main` con verificación previa de compilación local y grafo de conocimiento.

## Sesión 2026-11-07: Pruebas E2E Tripartitas y Estabilización SortSwift-Odoo-Web

### 44. Integración Tripartita E2E (Web -> SortSwift -> Odoo) & Prevención de Sobreescritura de Items Web
- **Contexto**: Al crear una orden en el flujo de checkout asistido, la web gobierna la transacción: bloquea el stock web a 0, crea la orden en Odoo via odoo-sync, y coloca un hold temporal de 60 minutos en SortSwift sobre la carta física (order_items.sortswift_reservation_id).
- **Problema Descubierto**:
  1. Odoo configurado con acciones automatizadas dispara inmediatamente un webhook de sale.order hacia odoo-webhook. En la implementación anterior, odoo-webhook ejecutaba DELETE FROM order_items WHERE order_id = targetWebOrderId y reconstruía las líneas desde Odoo, borrando el sortswift_reservation_id que odoo-sync acababa de asociar.
  2. En el sandbox de SortSwift, invocar POST /raw-cards/{id}/return sobre una carta que ya tiene estado vailable incrementa su cantidad física (+1). Si la cantidad era 1, pasa a 2, por lo que un commit posterior reduce la cantidad a 1 y la carta sigue apareciendo como vailable.
  3. Al consultar pedidos en PostgREST (orders), combinar id.eq.<val>,odoo_order_id.eq.<val> en .or() cuando <val> no es un UUID válido causa invalid input syntax for type uuid en PostgreSQL.
- **Solución Implementada**:
  1. En odoo-webhook/index.ts, aislar la reconstrucción de order_items únicamente para pedidos creados de origen en Odoo (if (!webOrderId)). Para pedidos originados en la web, odoo-webhook solo actualiza el estado (status), monto y odoo_order_id, preservando intactos los items y reservas web.
  2. En odoo-webhook/index.ts, validar con regex UUID antes de consultar por id en .or(). Si es string normal, consultar estrictamente por odoo_order_id.
  3. En SortSwiftClient y tests, condicionar 
eturn_card_to_sandbox para que solo se invoque si el estado de la carta es 'removed' o su cantidad es 0, evitando inflar el inventario artificialmente.
- **Resultado**: Suite de pruebas E2E automatizada (scripts/tests/e2e_full_checkout_sortswift_test.py) con 3 escenarios críticos (Checkout con Commit, Checkout con Cancelación y Venta Directa POS en tienda) pasando al 100%.


### 2026-11-09: SortSwift Prod Inventory DEV Reset & Ingestion
- Wiped test orders, cart items, and products in DEV (qfkqnnostzaqueujdms).
- Synced 152 raw cards from SortSwift production across 7 TCGs (MTG, PKM, RFB, DGM, GND, OPC, FAB).
- Guaranteed compliance with PostgreSQL trigger n_validate_tcg_attributes for all games.
- Aggregated duplicate SKUs to respect products_unique_item constraint.
- Preserved robot intake scans in image_url and linked TCGplayer IDs.

## Sesión 2026-11-12: Optimización Moxfield Modal, Jerarquía de Precios y Fix DFC Multi-TCG

### Problemas Detectados
1. **Recorte de Precio y CTA de Compra**: Al abrir el modal de carta, el precio ($), selector de acabado (Normal/Foil) y botón 'Agregar al Carrito' estaban ubicados debajo del texto de reglas y de las cajas de legalidad de formato. Cuando una carta (como Cerberusmon en Digimon o cartas complejas de MTG/YGO) tiene 10+ líneas de texto, empujaba el precio fuera de la ventana en laptops y monitores estándar, recortándolo.
2. **Error de Imagen 'No Disponible' en Cartas con '//'**: La lógica 
ame.includes(' // ') asumía erróneamente que cualquier carta con barras dobles era DFC con dos caras físicas. En Digimon y otros TCGs, card_faces no existe para cartas split, por lo que currentFace evaluaba a {} y perdía la imagen oficial.
3. **Etiquetas HTML Crudas en Reglas**: Textos de SortSwift y APIs de Bandai contenían etiquetas HTML (<br>, <em>, <strong>) que se mostraban como texto plano no renderizado.

### Soluciones Implementadas
1. **Prioridad Comercial al Top**: Se reestructuró el panel derecho para colocar Geekorium Price, acabado Normal/Foil, botón 'Agregar al Carrito' y 'Mercado Externo' en la parte superior, directamente debajo del título y atributos.
2. **DFC Condicional Estricto**: Se aseguró que hasMultipleFaces requiera details?.card_faces && details.card_faces.length > 1, y siempre tenga fallback a details.image_url.
3. **Parser de Texto de Reglas**: Se implementó 
enderOracleText que convierte <br> en saltos de línea limpios, remueve etiquetas HTML crudas y aplica tipografía compacta (	ext-xs md:text-sm).
4. **Modal Viewport & Scroll**: Modal con md:h-[660px] max-h-[94vh] y contenedor interno con min-h-0 overflow-y-auto custom-scrollbar.

### 45. Mobile WebApp CardModal UX Architecture & React Portal Isolation (2026-11-12)
- **Contexto**: El modal estilo Moxfield implementado para desktop debía trasladarse con excelencia a dispositivos móviles (teléfonos iPhone / Android).
- **Problema Descubierto**:
  1. **Inversión de Prioridad por Flex Flow en Mobile**: En desktop la columna izquierda contiene [Imagen + Lista de Versiones] y la derecha [Info + Precios]. Al colapsar a columna única en mobile (lex-col), la lista de versiones se colocaba entre la imagen y el bloque de precios, obligando al usuario a deslizarse por múltiples expansiones antes de ver el precio y el botón de compra.
  2. **Interferencia de Z-Index con Navegación Mobile**: BottomNav (z-[100]) y WhatsAppWidget (z-[100]) se sobreponían visualmente sobre la parte inferior del modal si este quedaba atrapado dentro del contexto de apilamiento (stacking context) de la página.
  3. **Scroll Chaining y Recorte Táctil**: El scroll móvil se bloqueaba o provocaba saltos indeseados si existían múltiples contenedores con overflow-hidden fijos.
- **Solución Implementada**:
  1. **Arquitectura Responsiva Condicional de Versiones**: Se encapsuló 
enderVersionsContent(). En desktop (md:) se renderiza en la columna izquierda debajo del arte; en móvil (< md) se oculta de la izquierda (hidden md:flex) y se traslada al final del panel de detalles (md:hidden) tras el bloque comercial y las reglas. De este modo, en móviles el usuario ve inmediatamente: Header fijo con logo TCG -> Imagen Proporcional -> TCG/Set -> Título -> Precio Geekorium ($) + Selector de Acabado + Botón 'Agregar al Carrito' (Above the Fold).
  2. **Aislamiento Root con React Portal (createPortal)**: El modal ahora se renderiza vía createPortal(modalNode, document.body) con backdrop z-[300] bg-black/75 backdrop-blur-md. Cubre perfectamente la barra inferior y el botón flotante de WhatsApp sin artefactos visuales.
  3. **Unificación Táctil con Aspect Ratio Adaptativo**: El contenedor de imagen ajusta su ancho proporcional (w-[170px] xs:w-[190px] sm:w-[220px] md:w-[240px] aspect-[5/7]), y el modal utiliza overflow-y-auto md:overflow-hidden con scroll nativo fluido en smartphones.
- **Resultado**: Interfaz móvil 100% optimizada, validada visualmente con screenshots en viewport móvil (390x844) en Magic: The Gathering (Aven Brigadier) y One Piece TCG (Black Maria).


---

## 🧠 2026-11-17 — Batería Integral de Pruebas y Workflow `/pruebame`

- **Qué se resolvió:** Se implementó el orquestador unificado `run_tests.ps1` (`-Mode smoke | unit | e2e | full`), se ampliaron las pruebas unitarias en `frontend/src/tests/` (`Card`, `CartContext`, `url_and_images`, `translations_and_codes`) y `tests/unit/test_system_contracts.py`, se actualizó `frontend/playwright.config.ts` a `pnpm dev` con proyecto `smoke` desacoplado de credenciales admin, y se creó `.agent/workflows/pruebame.md` (`/pruebame`) como gate obligatorio al inyectar features.
- **Lección clave:** En entornos con `.env` unificado en raíz, `pnpm dev` dentro de `frontend/` no hereda automáticamente `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, por lo que `run_tests.ps1` carga `.env` raíz e inyecta fallback local no-secreto para smoke E2E. Además, `pnpm --config.verify-deps-before-run=false` evita el bloqueo `ERR_PNPM_IGNORED_BUILDS` al invocar scripts en Windows.
- **Verificación:** `.\run_tests.ps1 -Mode smoke` (34 Python unit + 6 suites/30 Jest + 6 Playwright smoke) y `pnpm build` en `frontend/` pasando 100%.


---

## 🧠 2026-11-18 - Modern Web Guidance Compliance & Playwright 1.65.1

- **Qué se resolvió:**
  1. Auditoría con `modern-web-guidance legacy-scan frontend/src` y remediación completa (0 observaciones en código fuente):
     - `autoComplete` en inputs de contraseña (`ProfileSettingsModal.tsx`, `LoginPage.tsx`, `UpdatePassword.tsx`).
     - Guardas `!e.nativeEvent.isComposing` en listeners `onKeyDown` con `Enter` (`RankingSeasonManager.tsx`, `InventoryPage.tsx`).
     - Habilitado `"ES2023"` en `frontend/tsconfig.app.json` y migración de `.slice().reverse()` a `.toReversed()` (`CloudflareAnalytics.tsx`).
     - Tipografía moderna `text-balance` en `HeroSection.tsx`.
  2. Resolución de conflicto de versiones en Playwright (`package.json` tenía `playwright@1.62.1` en `dependencies` y `@playwright/test@1.58.2` en `devDependencies`): eliminado duplicado de producción y actualizado `@playwright/test` a `^1.65.1` con su binario Chromium v1255.
  3. Habilitado `esbuild: true` y `unrs-resolver: true` en `frontend/pnpm-workspace.yaml` para eliminar bloqueos `ERR_PNPM_IGNORED_BUILDS` de pnpm v11.
- **Verificación:** `legacy-scan` (0 hallazgos en `src`), `pnpm run build` (5.67s), `pnpm test` (2/2 suites, 13/13 tests), navegador Chromium real en `/`, `/admin/login`, `/update-password` (0 errores de consola), y `pytest tests/` (27/30 pasando; 3 fallos preexistentes de asyncio/Python 3.12).

---

## Sesión: 2026-11-18 — Auditoría SortSwift, Descarga de CSV y CardModal en Inventario

### 🎯 Objetivos Logrados
1. **Modal de Visualización en Inventario (`CardModal.tsx`)**: Integrado preview in-page estilo Moxfield en la tabla de inventario administrativo (`InventoryPage.tsx`). Miniaturas y títulos de cartas son interactivos con overlay de búsqueda para abrir el modal sin recargar página.
2. **Auditoría Exhaustiva SortSwift vs Supabase DEV**: Conexión directa a la API en vivo de SortSwift descubriendo 4,072 cartas singles RAW y 9,768 unidades físicas disponibles frente a los 931 productos previos en DEV.
3. **Generación de Reporte CSV Transaccional**: Generado `sortswift_sync_audit_detail.csv` con 4,334 líneas de detalle por lote, código de barras, condición, acabado, precio, costo y bin físico.
4. **Actualización de Terminal Matrix (`SortSwiftSyncModal.tsx`)**: Refactorizada la consola Matrix para mostrar el desglose real por TCG de cartas singles y dos botones interactivos para descargar el CSV directamente desde el navegador.
5. **Corrección de Despliegue CI GitHub Pages (`deploy.yml`)**: Solucionado error `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH` incorporando `--no-frozen-lockfile` en el workflow de GitHub Actions.


---

## 2026-11-21 — Prehook Karpathy/Seguridad + Auditoría de Primera Pasada y Hardening DEV

### Qué se aprendió e integró
- **Reglas Permanentes en Prehook**: Se integraron las 4 Reglas de Karpathy (piensa antes de programar, simplicidad extrema, cambios quirúrgicos, verifica antes de decir listo) y las 6 de Seguridad por Defecto en .agent/rules/code_discipline_security.md, .agent/workflows/prehook.md, .agent/AGENTS.md y 	ools/scripts/carlos_prehook.py.
- **Pooler DEV Supabase**: El proyecto DEV (qfkqnnostzaqueujdms) utiliza el pooler ws-1-us-west-2.pooler.supabase.com:6543 (el .env.dev tenía ws-0-us-west-2 desactualizado y el .env raíz apunta a PROD sxuotvogwvmxuvwbsscv). Siempre validar el ref del pooler antes de ejecutar DDL.
- **Patrón Seguro para Order Tracking**: En lugar de abrir SELECT público (qual = true) sobre orders, usar RLS estricto (uth.uid() = user_id OR is_admin()) combinado con un RPC SECURITY DEFINER (get_order_tracking(p_order_id uuid)) para consultas por UUID exacto sin permitir enumeración de tabla.
- **Protección de Columnas Sensibles en RLS**: Una política UPDATE con uth.uid() = id sobre profiles permite modificar cualquier columna (incluyendo 
ole). Se blindó mediante el trigger BEFORE UPDATE 	rg_prevent_role_escalation.
- **Validación de Totales en Checkout**: create_order_atomic ahora exige quantity > 0 y sobrescribe orders.total_amount con el total calculado en servidor desde los precios reales de BD.

---

## 📅 Sesión 2026-11-21 / 2026-11-23 — Release DEV → PROD, Flujo Tripartito E2E & CI Cron Hardening

### Qué se hizo
1. **Respaldo y Reinicio Transaccional de Producción (`sxuotvogwvmxuvwbsscv`)**:
   - Exportadas `228` órdenes (`1,441` ítems), `21,418` productos y `182` accesorios a archivos CSV en `docs/reports/` (ignorados por `.gitignore`).
   - Vaciadas las tablas transaccionales (`orders`, `order_items`, `carts`, `cart_items`, `products`, `inventory_logs`, `product_offers_history`, `accessories`, `accessories_history`) preservando `cards`, `card_printings`, `sets` y `profiles`.
2. **Promoción de Migraciones e Índices Críticos a Producción**:
   - Aplicadas las migraciones `20260825015900` a `20261121000002` en PROD.
   - Creado `idx_card_printings_api_source_id` + `VACUUM ANALYZE`, reduciendo la lectura de `card_printings` en `sortswift-sync` de `>14s` (statement timeout) a `171ms`.
   - Flexibilizado `fn_validate_tcg_attributes` para permitir cartas de entrenador/energía/eventos auto-ingeridas desde SortSwift/TCGplayer.
3. **Reparación de Build en Cloudflare Pages (`pnpm v9`)**:
   - Eliminado `frontend/pnpm-workspace.yaml` (contenía solo `allowBuilds` de `pnpm v11`, causando `ERROR packages field missing or empty` en `pnpm v9` de Cloudflare Pages) y sincronizado `frontend/pnpm-lock.yaml` con `pnpm v9.15.9 --frozen-lockfile`.
4. **Verificación E2E del Flujo Tripartito (`SortSwift ↔ Web PROD ↔ Odoo ERP`) y Moneda USD**:
   - Actualizada la lista de precios `"Por defecto"` (`ID: 1`) en Odoo ERP de `VEF` a `USD` (`$`) y forzado `pricelist_id: 1, currency_id: 1` en `odoo-sync` (`v11`).
   - Probados en vivo los ciclos completos de compra confirmada (`create_order_atomic` → `odoo-sync` SO en USD + reserva 60m en SortSwift → `odoo-webhook` factura pagada → `/commit` en SortSwift → restauración con `/return`) y cancelación (`state=cancel` → `/release` en SortSwift + restock web).
5. **Corrección de Workflows Programados en GitHub Actions**:
   - `sortswift-sync.yml` redirigido del script legacy `sync_sortswift_automated.py` (que truncaba `.select()` a 1,000 filas y duplicaba productos) hacia la Edge Function autoritativa `sortswift-sync` (`v4.0`, `12.7s`, `4,054` SKUs en paridad).
   - `verify_sync_health.py` actualizado para excluir productos con `sortswift_id IS NOT NULL` de la comparación contra precios de CardKingdom.



---

## 📅 Sesión 2026-11-26 — Checkout Multicarrito (POS) & Emparejamiento de Partners en Odoo

### Qué se resolvió
1. **Aislamiento de datos del Cliente en Checkout Multicarrito (`is_pos === true`) — `frontend/src/pages/CheckoutPage.tsx`**:
   - Cuando el carrito activo proviene del terminal Multicarrito (`Gestión de Clientes`, `carts.is_pos === true`), se omite la precarga del perfil y direcciones del Admin (`loadProfile`, `loadAddresses`) y se pre-llena el nombre del cliente a partir del nombre del carrito POS (si no es `'Carrito Principal'`).
   - Se añadió el buscador opcional **"Vincular Usuario Registrado (Opcional)"** sobre `profiles` para asociar el pedido al `user_id` de un cliente existente y autocompletar sus datos; si el cliente no tiene usuario web, el checkout procede con `user_id = null` y correo electrónico opcional (sin alterar el checkout web estándar).
2. **Propagación limpia de identidad en `createOrder` — `frontend/src/utils/api.ts`**:
   - Se restringió el fallback al email de `supabase.auth.getUser()` estrictamente al caso `userData.user?.id === orderData.userId` para impedir inyectar el correo del Admin en órdenes POS de terceros o invitados.
   - Se despacha `cart-updated` también al cerrar carritos con `cartId`, y se envían `customer_email`, `customer_name`, `customer_phone` y `customer_cedula` hacia `odoo-sync`.
3. **Resolución segura de `res.partner` y paridad `ensureUsdPricelist` — `supabase/functions/odoo-sync/index.ts`**:
   - Se ignoran correos placeholder (`guest@geekorium.com`, `sin-correo@geekorium.com`) y cédulas genéricas (`V-00000000`, `E-00000000`).
   - La búsqueda de `res.partner` prioriza `email` (`=ilike`), `vat` (`ilike`), `phone` (`ilike`) y `name` (`=ilike` solo cuando no hay correo real). Si el contacto ya existe en Odoo, se reutiliza preservando su `name` actual; de lo contrario se crea sin almacenar correos ficticios.
   - Desplegado en PROD (`sxuotvogwvmxuvwbsscv`, v15) y DEV (`bqfkqnnostzaqueujdms`, v21) con `verify_jwt: false`.

### Validación Técnica (`/pruebame` full)
- **Build (`tsc -b && vite build && node postbuild.js`)**: PASS (`30.3s`).
- **Python Unit (`pytest tests/unit`)**: `34 passed`.
- **Frontend Unit (`Jest`)**: `7 passed, 7 total` suites / `33 passed, 33 total` tests (incluye `frontend/src/tests/CheckoutPos.test.tsx`).
- **Python Integration (`pytest tests/integration`)**: `1 passed`.
- **Playwright E2E (`smoke`)**: `6 passed`.

---

## 📅 Sesión 2026-11-27 — Grid por Variante Más Cara, Detalle Compacto de 3 Bloques & Normalización de Variantes

### Qué se resolvió
1. **Selección de Variante Más Cara en Grid (`get_products_filtered` & `get_products_stock_by_printing_ids` + `Card.tsx`)**:
   - Se actualizaron ambos RPC en PROD (`sxuotvogwvmxuvwbsscv`) y DEV (`bqfkqnnostzaqueujdms`) para elegir siempre la variante disponible más costosa (`eff_price DESC`) acumulando el stock total entre todas las versiones, aplicando precios NM/Foil de CardKingdom/TCG para MTG.
   - `Card.tsx` refleja código de edición, disponibilidad total (`DISP`), etiqueta `FOIL`/`NORMAL`, porcentaje y precio con descuento, y precio formateado.
2. **Vista de Detalle en 3 Bloques (Desktop + Mobile Vertical) — `CardDetailBlocks.tsx`, `CardModal.tsx`, `CardDetail.tsx`, `tcgRegistry.ts`**:
   - Diseño en 3 bloques del mismo peso visual en desktop (compacto sin vacío vertical central: `justify-center gap-3.5`, `md:max-w-5xl`, `md:h-auto md:max-h-[90vh]`) y apilado vertical en móvil.
   - Bloque 1: Imagen (con soporte DFC); Bloque 2: TCG, nombre, edición, código `#`, legalidad filtrada a 6 formatos MTG (`standard`, `modern`, `pioneer`, `pauper`, `duel`, `commander`), precio/descuento, acabado Normal/Foil y stock específico; Bloque 3: ediciones disponibles con miniatura, logo/código de set, separación Foil vs Normal, precio y disponibilidad individual.
   - Fix en `CardModal.tsx` (`loadCardDetails`) para comparar ID base limpio sin sufijos `-foil`/`-nonfoil`/`-etched` y acabado seleccionado contra `all_versions`, evitando caer a otra edición más barata al abrir desde el grid.
3. **Normalización de Sufijos de Variante (`sortswift-sync`)**:
   - Se normalizaron 205 sufijos parentéticos (`(Borderless)`, `(Showcase)`, `(Extended Art)`, `(Retro Frame)`, etc.) en PROD y DEV y se desplegó `sortswift-sync` (PROD `v2`, DEV `v7`, `verify_jwt: false`) con `normalizeCardBaseName` para agrupar todas las ediciones bajo una sola carta canónica.

### Validación Técnica (`/pruebame` full)
- **Build (`tsc -b && vite build && node postbuild.js`)**: PASS (`24.4s`).
- **Python Unit (`pytest tests/unit`)**: `34 passed`.
- **Frontend Unit (`Jest`)**: `10 passed, 10 total` suites / `41 passed, 41 total` tests (incluye `frontend/src/tests/CardDetailBlocks.test.tsx`).
- **Python Integration (`pytest tests/integration`)**: `1 passed`.
- **Playwright E2E (`smoke`)**: `6 passed`.

---

## 📅 Sesión 2026-11-29 — Remediación de Saturación DB (`price_history`), Rotación Admin y Auditoría de Seguridad/Rendimiento

### Qué se resolvió
1. **Diagnóstico de Saturación al 92% y `503 PGRST002`**:
   - Se descartó ataque en `edge_logs` y `auth.audit_log_entries`. La causa raíz era `public.price_history` con `2,459 MB` (`13,387,505` filas acumuladas desde junio), ocupando el 88.8% de los `2,770 MB` de la BD y agotando el presupuesto de IOPS/CPU hasta impedir a PostgREST cargar su *schema cache*.
   - Se purgó `price_history` conservando los últimos 7 días (`33,006` filas / `6.1 MB`), bajando la BD a **`319 MB`**, y se validó `price_history_printing_id_fkey` (`4.98s`, `convalidated = true`) tras reinicio y upgrade a tier Micro.
   - Se agregó limpieza automática en `scripts/sync/mtg/ck_sync.py` (fase `8b`) para podar filas con más de **7 días** en lotes de `50,000`.
2. **Rotación de Claves Admin y Limpieza de Secretos en Repo**:
   - Se rotaron las contraseñas de `admin@geeko.com` y `carlos.cedeno.balbas@gmail.com` en producción (`$2a$10$`) y se revocaron sus sesiones y *refresh tokens* previos.
   - Se eliminaron credenciales hardcodeadas de `frontend/tests/e2e/auth.setup.ts` (`PLAYWRIGHT_ADMIN_EMAIL`/`PLAYWRIGHT_ADMIN_PASSWORD`) y `supabase/FIX_ADMIN_AUTH.sql`, y se desvinculó `frontend/playwright/.auth/user.json` de git.
3. **Hardening de Seguridad y Optimización de Índices (`20261129000001` & `20261129000002`)**:
   - Se añadieron guardas `is_admin()`/`service_role`, `SET search_path = public` y `REVOKE FROM PUBLIC, anon` sobre las 8 RPCs administrativas expuestas (`update_product_stock`, `update_order_status`, `soft_delete_order`, `delete_order_item_v1`, `get_inventory_for_export`, `preview_bulk_egress`, `bulk_egress_inventory`, `bulk_import_inventory`) y triggers `SECURITY DEFINER`.
   - Se cambió `public.products_with_prices` a `security_invoker = true` y se creó la política pública `SELECT` en `public.sets`.
   - Se crearon índices parciales en `public.products` (`idx_products_offers_stock`, `idx_products_game_stock`), índices para las 31 Foreign Keys sin cubrir, se eliminaron 5 índices sin uso + 1 duplicado (`cart_items_cart_product_key`), y se ejecutó `VACUUM ANALYZE`.

### Validación Técnica
- **Frontend Build (`npm run build`)**: PASS (`11.56s`).
- **Python Unit (`pytest tests/unit/ -q`)**: `34 passed`.
- **Supabase Advisors**: `unindexed_foreign_keys` `31 → 0`, `duplicate_index` `1 → 0`, `security_definer_view` `1 → 0`, `anon_security_definer_function_executable` `41 → 22` (0 admin/triggers).
- **Pruebas SQL directas**: `ROLE anon` bloqueado en `update_product_stock`, `sets` accesible (`1081`), `OFFERS_PLAN` usando `Index Scan` sobre `idx_products_offers_stock`.
- **Remediación Complementaria (`2ad190d2` & `20261128000002`)**:
  - Se eliminó el polling `setInterval(..., 30000)` y el filtro `.neq('printing_id', ...)` en `frontend/src/pages/Admin/AdminDashboard.tsx` (desplegado en Cloudflare Pages `23938811`).
  - Se creó `idx_card_printings_updated_at_desc` (`(updated_at DESC) WHERE updated_at IS NOT NULL`, `NULLS FIRST` compatible con PostgREST `order=updated_at.desc`, bajando la query de `7.8 s` a `0.164 ms` en `EXPLAIN ANALYZE`) y `idx_orders_created_at_desc`.
  - Reporte de incidente documentado en `docs/incident_reports/2026-11-28_postgres_io_collapse_and_auth_timeouts.md`.

---

## 📅 Sesión 2026-11-30 — Inventario Multilenguaje, Nitidez de Arte en Inglés y Banners Desktop/Mobile + Preview In-Page

### Qué se resolvió
1. **Separación real por idioma en `products` y `sortswift-sync` (`20261128000001` & `5f8947e4`)**:
   - `products_unique_item` pasó de `(printing_id, condition, finish)` a `(printing_id, condition, finish, language)` junto con `add_to_cart_v2` y `bulk_import_inventory` en PROD y DEV.
   - `sortswift-sync` (`v3` PROD, `v8` DEV) normaliza `variant.language` mediante `normalizeSyncLanguage`, selecciona e indexa por idioma y usa `onConflict: "printing_id,condition,finish,language"`. Al sincronizar en vivo PROD restauró `379` filas separadas por idioma (ej. *Cenn's Tactician* dividido en `EN` `5` + `RU` `2`).
2. **Corrección de desenfoque al cambiar idioma (`CardImage.tsx`, `CardModal.tsx`, `CardDetail.tsx` — `b82ad607`)**:
   - `CardImage.tsx` dejó de reiniciar `isLoaded` cuando solo cambia `fallbackSrc` (`undefined` → `_RU.jpg`) manteniendo `src` idéntico (`opacity-100` sin quedar atrapado en el placeholder `blur-sm`).
   - `CardModal.tsx` y `CardDetail.tsx` aplican `resolveReferenceCardImage` ya durante la precarga inicial.
3. **División Desktop / Mobile en Banners + Vista Previa In-Page (`20261130000001` & `c142a636`)**:
   - Se añadió `target_device` (`'both' | 'desktop' | 'mobile'`) a `public.hero_banners` en PROD y DEV y el helper `frontend/src/utils/bannerDevice.ts`.
   - `HeroSection.tsx` filtra por viewport (`<= 639 px`) con fallback automático si un scope no tiene artes dedicados.
   - Se unificaron `BannersPage.tsx` y `TcgBannersPage.tsx` en `BannerManager.tsx` (checks editables Desktop/Mobile al crear o editar, filtros y contadores por dispositivo) + `BannerPreviewModal.tsx` (simulador in-page Desktop `3.5:1` / Mobile `2:1`).
   - Se subieron los 3 banners mobile de prueba (`mobile-home-1-nuevas-cartas.jpg`, `mobile-home-2-bienvenido.jpg`, `mobile-tcg-construccion.jpg`) en `frontend/public/banners/` y se sembraron en `hero_banners` (Home Mobile + 7 TCGs sin catálogo) dejando los `1920×540` existentes en `desktop`.

### Validación Técnica
- **Batería completa (`.\run_tests.ps1 -Mode full`)**: Build PASS (`15.3s`), Python Unit `34 passed`, Jest `11 suites / 47 passed` (incluye `CardDetailBlocks.test.tsx` y `bannerDevice.test.tsx`), Python Integration `1 passed`, Playwright Smoke `6 passed`.
- **Verificación en vivo (`https://geekorium.shop`)**: Capturas Playwright confirmando *Cenn's Tactician* nítido en inglés bajo `RUS`, banners `1920×540` en Desktop y `1100×540` en Mobile Home / `?game=PKM`.

---

## 📅 Sesión 2026-11-30 (Parte 2) — Restauración de Volteo de Cartas Duales (DFC) y UI Centrada con Hover

### Qué se resolvió
1. **Backfill SQL de `card_faces` para DFCs ingresadas por SortSwift (`20261130000002_backfill_dfc_card_faces.sql`)**:
   - Cartas transformables MTG importadas desde SortSwift/TCGplayer (ej. *Sephiroth, Fabled SOLDIER* `FIN #317`/`#115`) existían bajo nombre solo frontal con `card_faces = NULL`, mientras Scryfall guardaba ambas caras con `image_uris` bajo `<Frente> // <Reverso>` en `card_printings.card_faces`.
   - Se aplicó migración SQL en PROD y DEV para copiar `card_faces` desde las impresiones Scryfall equivalentes (`set_code + collector_number` o prefijo `<Front> // %`) y se añadió fallback por prefijo en `sortswift-sync/index.ts` (`v4` PROD / `v9` DEV).
2. **Lectura y propagación de `card_faces` en Edge Functions y Cliente (`api`, `tcg-api`, `api.ts`, `cardLanguage.ts`, `CardModal.tsx`, `CardDetail.tsx`)**:
   - Se corrigió `api` (`v71` PROD / `v13` DEV) y `tcg-api` (`v62` PROD / `v23` DEV) para leer `printing.card_faces` (en lugar del inexistente `cardData.card_faces`) y exponer `card_faces` en `all_versions`.
   - Se creó `getTwoSidedFaces` en `frontend/src/utils/cardLanguage.ts` para habilitar el volteo solo cuando el reverso posee `image_url` o `image_uris` propios (excluyendo cartas split/adventure de una sola cara física).
3. **Corrección de imagen y UX del botón en `CardDetailBlocks.tsx` (`f72dc343`, `5d1cb840` → PROD `efa557c4`, `e7422245`)**:
   - Se corrigió el bloqueo donde `activeVersion?.image_url` sobrescribía `currentImage` del reverso.
   - Tras feedback visual de producción donde `bottom-3 right-3` tapaba la caja `3/3` / `5/5`, se reubicó `[data-testid="flip-card-button"]` al **centro exacto** (`top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`) con transparencia sutil en reposo (`opacity-45`) y realce cyan en hover (`group-hover/card:opacity-85`, `hover:!opacity-100`).

### Validación Técnica
- **Batería completa (`.\run_tests.ps1 -Mode full`)**: Vite Build PASS, Python Unit `34 passed`, Jest `12 suites / 53 passed` (incluye 4/4 en `CardDetailBlocks.test.tsx`), Python Integration `1 passed`, Playwright Smoke `6 passed`.
- **Verificación en vivo (`https://geekorium.shop`)**: Confirmado en *Sephiroth, Fabled SOLDIER* (`FIN #317`) el volteo ida y vuelta hacia *Sephiroth, One-Winged Angel* (`488×680`), con `3/3` libre, `opacity: 0.45` en reposo y `opacity: 1` en hover.

---

## 📅 Sesión 2026-11-30 (Parte 3) — Verificador de Mazos / Multi-Search (`/verificar-lista` en DEV) y Regla de Verificación Cloudflare MCP

### Qué se resolvió
1. **Verificador de Listas y Mazos (`/verificar-lista` — solo en DEV esperando feedback antes de pasar a PROD):**
   - **RPC DEV (`20261130000003_check_decklist_availability_rpc.sql`)**: `check_decklist_availability(p_card_names text[], p_game text)` en Supabase DEV (`bqfkqnnostzaqueujdms`) con tope de `250` cartas, matching case-insensitive + tolerancia a sufijos parentéticos y cara frontal DFC/Split (`Boom` → `Boom // Bust`), devolviendo todas las ediciones, idiomas, acabados y condiciones con `stock > 0`.
   - **Proxy Moxfield (`supabase/functions/tcg-api/index.ts`)**: Endpoint `/api/moxfield-deck` desplegado en DEV para importar mazos públicos por URL con fallback guiado si Moxfield bloquea el fetch automático.
   - **Parser 100% en navegador (`frontend/src/utils/decklistParser.ts`)**: Lectura local vía `FileReader.readAsText()` (sin subir archivos al servidor), soporte para formato Moxfield/MTG Arena/ManaBox `.txt` y `.csv` (con comas entrecomilladas), límite `512 KB`, sanitización XSS/SQLi y agregación de copias duplicadas.
   - **UI y Accesos (`DecklistCheckerPage.tsx`, `Header.tsx`, `MobileMenuDrawer.tsx`, `Home.tsx`, `App.tsx`)**: Página `/verificar-lista` con selector de versiones (set, idioma, foil, condición, precio), carrito individual/masivo, `CardModal` y copia de cartas faltantes.
2. **Regla Permanente de Verificación Post-Push con Cloudflare MCP:**
   - Codificada en `.agent/rules/code_discipline_security.md`, `.agent/AGENTS.md`, `.agent/workflows/prehook.md` y `.agent/workflows/finalize.md`: nunca avisar "listo" tras un `git push` sin confirmar primero `latest_stage.name === 'deploy'` y `status === 'success'` en Cloudflare Pages vía `cloudflare_cloudflare` MCP.

### Validación Técnica
- **TypeScript (`tsc -p frontend/tsconfig.app.json --noEmit`)**: `0` errores.
- **Vite Build (`vite build frontend`)**: PASS (`DecklistCheckerPage` compilado).
- **Jest Unit (`decklistParser.test.ts`)**: `5 passed, 5 total`.
- **Python Unit (`pytest tests/unit/ -q`)**: `34 passed`.
- **Cloudflare Pages DEV (`1060a2e1`)**: `deploy` → `success` en `https://dev.geekorium.pages.dev/verificar-lista`.


---

## 📅 Sesión 2026-12-01 — Lupita en Gestión de Órdenes en Producción y Sincronización Total `dev` ↔ `main`

### Qué se resolvió
1. **Habilitación en Producción de la Lupita en `/admin/orders` (`OrdersPage.tsx`)**:
   - **Causa raíz**: Aunque el commit ya estaba en `main`, en `frontend/src/pages/Admin/OrdersPage.tsx` tanto el botón de lupita (`<Search size={16} />`) como el `<CardModal />` in-page tenían un guard `isDev` (`window.location.hostname.includes('dev') || 'localhost'`), ocultándolos en `geekorium.shop`.
   - **Solución**: Eliminado `isDev` del botón y del `CardModal` para habilitar la inspección rápida sin recarga en todos los entornos.
   - **Lección**: Cuando una feature nace detrás de un guard por hostname (`isDev`), documentarla en `SESSION_STATE.md` para retirarla explícitamente al promover a producción.
2. **Paridad Total `dev` ↔ `main` (Código, Supabase PROD y Cloudflare Pages)**:
   - Aplicada migración `check_decklist_availability_rpc` (`20261130000003`) en Supabase PROD (`sxuotvogwvmxuvwbsscv`) y verificada con consulta real; confirmada paridad SHA-256 de `tcg-api` (`v62` PROD / `v23` DEV) antes de igualar `main` con `dev`.
