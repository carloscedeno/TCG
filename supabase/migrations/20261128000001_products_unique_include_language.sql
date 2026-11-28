-- Include `language` in public.products unique identity so distinct language copies
-- (e.g., Russian + English NM nonfoil) remain separate inventory rows instead of colliding.

UPDATE public.products
SET language = CASE UPPER(TRIM(COALESCE(language, '')))
    WHEN '' THEN 'EN'
    WHEN 'EN' THEN 'EN'
    WHEN 'ENG' THEN 'EN'
    WHEN 'ENGLISH' THEN 'EN'
    WHEN 'ES' THEN 'ES'
    WHEN 'SP' THEN 'ES'
    WHEN 'SPN' THEN 'ES'
    WHEN 'ESP' THEN 'ES'
    WHEN 'SPANISH' THEN 'ES'
    WHEN 'JP' THEN 'JP'
    WHEN 'JA' THEN 'JP'
    WHEN 'JPN' THEN 'JP'
    WHEN 'JAPANESE' THEN 'JP'
    WHEN 'KO' THEN 'KO'
    WHEN 'KR' THEN 'KO'
    WHEN 'KOR' THEN 'KO'
    WHEN 'KOREAN' THEN 'KO'
    WHEN 'DE' THEN 'DE'
    WHEN 'GER' THEN 'DE'
    WHEN 'GERMAN' THEN 'DE'
    WHEN 'RU' THEN 'RU'
    WHEN 'RUS' THEN 'RU'
    WHEN 'RUSSIAN' THEN 'RU'
    WHEN 'PT' THEN 'PT'
    WHEN 'POR' THEN 'PT'
    WHEN 'PORTUGUESE' THEN 'PT'
    WHEN 'IT' THEN 'IT'
    WHEN 'ITA' THEN 'IT'
    WHEN 'ITALIAN' THEN 'IT'
    WHEN 'FR' THEN 'FR'
    WHEN 'FRA' THEN 'FR'
    WHEN 'FRENCH' THEN 'FR'
    WHEN 'CT' THEN 'CT'
    WHEN 'ZHT' THEN 'CT'
    WHEN 'TCH' THEN 'CT'
    WHEN 'TRADITIONAL CHINESE' THEN 'CT'
    WHEN 'CS' THEN 'CS'
    WHEN 'ZHS' THEN 'CS'
    WHEN 'SCH' THEN 'CS'
    WHEN 'CN' THEN 'CS'
    WHEN 'SIMPLIFIED CHINESE' THEN 'CS'
    ELSE UPPER(TRIM(COALESCE(language, 'EN')))
END
WHERE language IS NULL
   OR TRIM(language) = ''
   OR language <> UPPER(TRIM(language))
   OR length(TRIM(language)) > 2;

ALTER TABLE public.products
    ALTER COLUMN language SET DEFAULT 'EN';

ALTER TABLE public.products
    ALTER COLUMN language SET NOT NULL;

ALTER TABLE public.products
    DROP CONSTRAINT IF EXISTS products_unique_item;

ALTER TABLE public.products
    ADD CONSTRAINT products_unique_item UNIQUE (printing_id, condition, finish, language);

CREATE OR REPLACE FUNCTION public.add_to_cart_v2(p_identifier text, p_quantity integer, p_finish text DEFAULT 'nonfoil'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
    DECLARE
      v_user_id uuid;
      v_product_id uuid;
      v_cart_id uuid;
      v_printing_id uuid;
      v_name text;
      v_set_code text;
      v_image_url text;
      v_price numeric;
      v_clean_id text;
      v_p_finish text;
    BEGIN
      -- Normalización de parámetros
      v_p_finish := LOWER(COALESCE(p_finish, 'nonfoil'));
      
      -- Extraer exactamente el primer UUID que aparezca en la cadena (maneja sufijos como -foil)
      v_clean_id := (REGEXP_MATCH(p_identifier, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'))[1];

      IF v_clean_id IS NULL THEN
         RETURN jsonb_build_object('success', false, 'message', 'Identificador no válido: no se encontró UUID');
      END IF;

      -- Prioridad a auth.uid() para seguridad
      v_user_id := auth.uid();
      
      IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'message', 'Sesión no válida');
      END IF;

      -- 1. Intentar encontrar como PRODUCTO físico existente
      -- Buscamos por ID directo o por printing_id con el finish solicitado
      SELECT id INTO v_product_id 
      FROM public.products 
      WHERE (id::text = v_clean_id OR (printing_id::text = v_clean_id AND LOWER(COALESCE(finish, 'nonfoil')) = v_p_finish))
      ORDER BY stock DESC, updated_at DESC
      LIMIT 1;

      -- 2. Si no es un producto físico en inventario, intentar crear uno virtual desde el catálogo (printing_id o card_id)
      IF v_product_id IS NULL THEN
        
        -- Intentamos resolver el ID ya sea porque es un printing_id OR un card_id
        SELECT 
          c.card_name, s.set_code, cp.image_url, 
          COALESCE(
            CASE WHEN v_p_finish = 'foil' THEN cp.avg_market_price_foil_usd ELSE cp.avg_market_price_usd END,
            0
          ) as mkt_price,
          cp.printing_id -- Capturamos el verdadero printing_id por si nos pasaron un card_id
        INTO v_name, v_set_code, v_image_url, v_price, v_printing_id
        FROM public.card_printings cp
        JOIN public.cards c ON cp.card_id = c.card_id
        JOIN public.sets s ON cp.set_id = s.set_id
        WHERE cp.printing_id = v_clean_id::uuid OR cp.card_id = v_clean_id::uuid
        ORDER BY cp.release_date DESC NULLS LAST
        LIMIT 1;

        IF v_name IS NOT NULL THEN
          -- Creamos la entrada en products con stock 0 (On Demand/Virtual)
          INSERT INTO public.products (printing_id, condition, finish, language, stock, price, name, set_code, image_url)
          VALUES (v_printing_id, 'NM', v_p_finish, 'EN', 0, v_price, v_name, v_set_code, v_image_url)
          ON CONFLICT (printing_id, condition, finish, language) DO UPDATE SET 
            price = CASE WHEN COALESCE(public.products.price, 0) = 0 THEN EXCLUDED.price ELSE public.products.price END
          RETURNING id INTO v_product_id;
        END IF;
      END IF;

      IF v_product_id IS NULL THEN
         RETURN jsonb_build_object('success', false, 'message', 'No se pudo identificar la entidad');
      END IF;

      -- 3. Obtener o crear carrito activo para el usuario (Priorizando el modificado más recientemente)
      SELECT id INTO v_cart_id FROM public.carts 
      WHERE user_id = v_user_id AND is_active = true 
      ORDER BY updated_at DESC LIMIT 1;
      
      IF v_cart_id IS NULL THEN
        INSERT INTO public.carts (user_id, name, is_active)
        VALUES (v_user_id, 'Carrito Principal', true)
        RETURNING id INTO v_cart_id;
      END IF;

      -- 4. Agregar ítem al carrito
      INSERT INTO public.cart_items (cart_id, product_id, quantity, updated_at)
      VALUES (v_cart_id, v_product_id, p_quantity, now())
      ON CONFLICT (cart_id, product_id) DO UPDATE SET 
        quantity = public.cart_items.quantity + EXCLUDED.quantity,
        updated_at = now();

      -- 5. Actualizar updated_at del carrito para sincronización con get_user_cart
      UPDATE public.carts SET updated_at = now() WHERE id = v_cart_id;

      RETURN jsonb_build_object('success', true, 'cart_id', v_cart_id, 'product_id', v_product_id);
    END;
$function$;

CREATE OR REPLACE FUNCTION public.bulk_import_inventory(p_items jsonb, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET statement_timeout TO '120s'
AS $function$
DECLARE
    v_imported_count INTEGER := 0;
    v_errors TEXT[] := ARRAY[]::TEXT[];
    v_failed_indices INTEGER[] := ARRAY[]::INTEGER[];
    v_total_rows INTEGER;
BEGIN
    v_total_rows := jsonb_array_length(p_items);

    -- 1. Create a temp table with all required metadata for products table
    CREATE TEMP TABLE import_mapping ON COMMIT DROP AS
    WITH input_data AS (
        SELECT 
            (elem->>'name')::TEXT as name,
            (elem->>'set_code')::TEXT as set_code,
            (elem->>'collector_number')::TEXT as collector_number,
            (elem->>'scryfall_id')::TEXT as scryfall_id,
            CASE 
                WHEN (elem->>'quantity') ~ '^[0-9]+$' THEN (elem->>'quantity')::INTEGER
                ELSE 1
            END as quantity,
            CASE 
                WHEN (elem->>'price') ~ '^[0-9.]+$' THEN (elem->>'price')::NUMERIC
                ELSE 0
            END as price,
            COALESCE((elem->>'condition')::TEXT, 'NM') as condition,
            LOWER(COALESCE(elem->>'finish', 'nonfoil')) as finish,
            COALESCE(NULLIF(UPPER(TRIM((elem->>'language')::TEXT)), ''), 'EN') as language,
            (idx - 1)::INTEGER as original_index
        FROM jsonb_array_elements(p_items) WITH ORDINALITY AS t(elem, idx)
    ),
    matched_by_id AS (
        SELECT 
            id.original_index,
            cp.printing_id,
            c.card_name as db_card_name,
            cp.set_code as db_set_code,
            COALESCE(cp.image_url_normal, cp.image_url) as db_image_url,
            cp.rarity as db_rarity,
            cp.is_foil,
            cp.released_at,
            0 as match_priority
        FROM input_data id
        JOIN card_printings cp ON id.scryfall_id IS NOT NULL 
            AND id.scryfall_id ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' 
            AND cp.scryfall_id = id.scryfall_id::UUID
        LEFT JOIN cards c ON cp.card_id = c.card_id
    ),
    matched_by_name_strict AS (
        SELECT 
            id.original_index,
            cp.printing_id,
            c.card_name as db_card_name,
            cp.set_code as db_set_code,
            COALESCE(cp.image_url_normal, cp.image_url) as db_image_url,
            cp.rarity as db_rarity,
            cp.is_foil,
            cp.released_at,
            1 as match_priority
        FROM input_data id
        LEFT JOIN matched_by_id m0 ON id.original_index = m0.original_index
        JOIN card_printings cp ON m0.original_index IS NULL 
            AND id.set_code IS NOT NULL AND cp.set_code ILIKE id.set_code
            AND id.collector_number IS NOT NULL AND cp.collector_number = id.collector_number
        JOIN cards c ON cp.card_id = c.card_id
            AND id.name IS NOT NULL AND (
                c.card_name ILIKE id.name OR 
                c.card_name ILIKE (id.name || ' // %')
            )
    ),
    matched_by_name_partial AS (
        SELECT 
            id.original_index,
            cp.printing_id,
            c.card_name as db_card_name,
            cp.set_code as db_set_code,
            COALESCE(cp.image_url_normal, cp.image_url) as db_image_url,
            cp.rarity as db_rarity,
            cp.is_foil,
            cp.released_at,
            2 as match_priority
        FROM input_data id
        LEFT JOIN matched_by_id m0 ON id.original_index = m0.original_index
        LEFT JOIN matched_by_name_strict m1 ON id.original_index = m1.original_index
        JOIN card_printings cp ON m0.original_index IS NULL AND m1.original_index IS NULL
            AND id.set_code IS NOT NULL AND cp.set_code ILIKE id.set_code
            AND id.collector_number IS NULL
        JOIN cards c ON cp.card_id = c.card_id
            AND id.name IS NOT NULL AND (
                c.card_name ILIKE id.name OR 
                c.card_name ILIKE (id.name || ' // %')
            )
    ),
    all_matches AS (
        SELECT * FROM matched_by_id
        UNION ALL
        SELECT * FROM matched_by_name_strict
        UNION ALL
        SELECT * FROM matched_by_name_partial
    ),
    best_matches AS (
        SELECT DISTINCT ON (original_index)
            m.*,
            id.finish as requested_finish
        FROM all_matches m
        JOIN input_data id ON m.original_index = id.original_index
        ORDER BY 
            m.original_index,
            m.match_priority,
            CASE 
                WHEN id.finish = 'foil' AND m.is_foil = true THEN 0
                WHEN id.finish = 'nonfoil' AND m.is_foil = false THEN 0
                ELSE 1
            END ASC,
            m.released_at DESC
    )
    SELECT 
        id.*, 
        bm.printing_id, 
        bm.db_card_name, 
        bm.db_set_code, 
        bm.db_image_url, 
        bm.db_rarity
    FROM input_data id
    LEFT JOIN best_matches bm ON id.original_index = bm.original_index;

    -- 2. Aggregate counts for duplicate (printing_id, condition, finish, language) pairs to avoid ON CONFLICT errors
    WITH aggregated_data AS (
        SELECT 
            printing_id,
            MAX(COALESCE(db_card_name, name)) as name,
            MAX(db_set_code) as set_code,
            MAX(price) as price,
            SUM(quantity) as stock,
            condition,
            finish,
            language,
            MAX(db_image_url) as image_url,
            MAX(db_rarity) as rarity
        FROM import_mapping
        WHERE printing_id IS NOT NULL
        GROUP BY 
            printing_id, 
            condition,
            finish,
            language
    ),
    upserted AS (
        INSERT INTO public.products (
            printing_id, 
            name, 
            game, 
            set_code, 
            set_name,
            price, 
            stock, 
            condition,
            finish,
            language,
            image_url, 
            rarity,
            restocked_at
        )
        SELECT 
            a.printing_id, 
            a.name,
            '22', -- Magic: The Gathering
            a.set_code,
            (SELECT set_name FROM sets s WHERE s.set_code = a.set_code OR s.set_code = LOWER(a.set_code) LIMIT 1),
            a.price, 
            a.stock, 
            a.condition,
            a.finish,
            a.language,
            a.image_url,
            a.rarity,
            now()
        FROM aggregated_data a
        ON CONFLICT (printing_id, condition, finish, language) 
        DO UPDATE SET 
            stock = public.products.stock + EXCLUDED.stock,
            price = CASE WHEN EXCLUDED.price > 0 THEN EXCLUDED.price ELSE public.products.price END,
            updated_at = now(),
            restocked_at = now()
        RETURNING 1
    ),
    inserted_logs AS (
        INSERT INTO public.inventory_logs (
            action_type, reason, printing_id, quantity, condition, finish, user_id
        )
        SELECT 
            'IMPORT', 'BULK_UPLOAD', a.printing_id, a.stock, a.condition, a.finish, p_user_id
        FROM aggregated_data a
        RETURNING 1
    )
    SELECT count(*) INTO v_imported_count FROM upserted;

    -- 3. Collect errors for missing cards
    SELECT 
        ARRAY_AGG('Row ' || (original_index + 1) || ' (' || COALESCE(name, 'Unknown') || '): Card not found'),
        ARRAY_AGG(original_index)
    INTO v_errors, v_failed_indices
    FROM import_mapping
    WHERE printing_id IS NULL;

    RETURN jsonb_build_object(
        'imported_count', COALESCE(v_imported_count, 0),
        'total_rows', v_total_rows,
        'errors', COALESCE(v_errors, ARRAY[]::TEXT[]),
        'failed_indices', COALESCE(v_failed_indices, ARRAY[]::INTEGER[])
    );
END;
$function$;
