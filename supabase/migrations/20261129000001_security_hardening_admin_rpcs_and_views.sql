-- Migration: Security Hardening (Admin RPC Guards, View Invoker, Sets RLS, Search Path)
-- Date: 2026-11-29

-- ============================================================================
-- 1. ADD ADMIN / SERVICE_ROLE GUARDS TO EXPOSED SECURITY DEFINER ADMIN RPCs
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_product_stock(p_product_id uuid, p_new_quantity integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
     AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;

  UPDATE public.products
  SET stock = p_new_quantity, updated_at = now()
  WHERE id = p_product_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_order_status(p_order_id uuid, p_new_status text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_current_status TEXT;
    v_item RECORD;
BEGIN
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    SELECT status INTO v_current_status FROM public.orders WHERE id = p_order_id;
    
    IF v_current_status IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Order not found');
    END IF;

    -- Restock Logic: If moving TO cancelled/returned FROM active
    IF (p_new_status = 'cancelled' OR p_new_status = 'returned') AND (v_current_status <> 'cancelled' AND v_current_status <> 'returned') THEN
        FOR v_item IN SELECT product_id, accessory_id, quantity FROM public.order_items WHERE order_id = p_order_id
        LOOP
            IF v_item.product_id IS NOT NULL THEN
                UPDATE public.products 
                SET stock = stock + v_item.quantity 
                WHERE id = v_item.product_id;
            ELSIF v_item.accessory_id IS NOT NULL THEN
                UPDATE public.accessories 
                SET stock = stock + v_item.quantity 
                WHERE id = v_item.accessory_id;
            END IF;
        END LOOP;
        
    -- Restoring Logic: If moving FROM cancelled/returned TO active
    ELSIF (v_current_status = 'cancelled' OR v_current_status = 'returned') AND (p_new_status <> 'cancelled' AND p_new_status <> 'returned') THEN
        FOR v_item IN SELECT product_id, accessory_id, quantity FROM public.order_items WHERE order_id = p_order_id
        LOOP
            IF v_item.product_id IS NOT NULL THEN
                UPDATE public.products 
                SET stock = stock - v_item.quantity 
                WHERE id = v_item.product_id;
            ELSIF v_item.accessory_id IS NOT NULL THEN
                UPDATE public.accessories 
                SET stock = stock - v_item.quantity 
                WHERE id = v_item.accessory_id;
            END IF;
        END LOOP;
    END IF;

    UPDATE public.orders 
    SET status = p_new_status
    WHERE id = p_order_id;

    RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$function$;

CREATE OR REPLACE FUNCTION public.soft_delete_order(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_order RECORD;
    v_item RECORD;
BEGIN
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;
    IF v_order IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Order not found');
    END IF;

    IF v_order.status = 'deleted' THEN
        RETURN jsonb_build_object('success', true);
    END IF;

    IF v_order.status IN ('pending_verification', 'awaiting_payment', 'pending_payment', 'payment_uploaded', 'on_hold') THEN
        FOR v_item IN SELECT product_id, accessory_id, quantity FROM public.order_items WHERE order_id = p_order_id
        LOOP
            IF v_item.product_id IS NOT NULL THEN
                UPDATE public.products 
                SET stock = stock + v_item.quantity 
                WHERE id = v_item.product_id;
            ELSIF v_item.accessory_id IS NOT NULL THEN
                UPDATE public.accessories 
                SET stock = stock + v_item.quantity 
                WHERE id = v_item.accessory_id;
            END IF;
        END LOOP;
    END IF;

    UPDATE public.orders SET status = 'deleted' WHERE id = p_order_id;

    RETURN jsonb_build_object('success', true);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$function$;

CREATE OR REPLACE FUNCTION public.delete_order_item_v1(p_order_item_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_order_item RECORD;
    v_order RECORD;
    v_new_total NUMERIC;
    v_deduction NUMERIC;
BEGIN
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    SELECT * INTO v_order_item FROM public.order_items WHERE id = p_order_item_id;
    IF v_order_item IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Order item not found');
    END IF;

    SELECT * INTO v_order FROM public.orders WHERE id = v_order_item.order_id;
    IF v_order IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Order not found');
    END IF;

    v_deduction := COALESCE(v_order_item.quantity * v_order_item.price_at_purchase, 0);

    IF v_order.status IN ('pending_verification', 'awaiting_payment', 'pending_payment', 'payment_uploaded', 'on_hold') THEN
        IF v_order_item.product_id IS NOT NULL THEN
            UPDATE public.products 
            SET stock = stock + v_order_item.quantity 
            WHERE id = v_order_item.product_id;
        ELSIF v_order_item.accessory_id IS NOT NULL THEN
            UPDATE public.accessories 
            SET stock = stock + v_order_item.quantity 
            WHERE id = v_order_item.accessory_id;
        END IF;
    END IF;

    DELETE FROM public.order_items WHERE id = p_order_item_id;

    UPDATE public.orders 
    SET total_amount = GREATEST(0, total_amount - v_deduction)
    WHERE id = v_order.id
    RETURNING total_amount INTO v_new_total;

    RETURN jsonb_build_object('success', true, 'new_total', v_new_total);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_inventory_for_export()
RETURNS TABLE(out_name text, out_set_code text, out_collector text, out_condition text, out_finish text, out_qty integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    RETURN QUERY
    SELECT 
        p.name as out_name,
        p.set_code as out_set_code,
        cp.collector_number::text as out_collector,
        p.condition as out_condition,
        p.finish as out_finish,
        p.stock as out_qty
    FROM public.products p
    LEFT JOIN public.card_printings cp ON p.printing_id = cp.printing_id
    WHERE p.stock > 0
    ORDER BY p.name ASC, p.set_code ASC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.preview_bulk_egress(p_items jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_total_rows INTEGER;
BEGIN
    IF current_setting('role', true) NOT IN ('service_role', 'postgres', 'supabase_admin')
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    v_total_rows := jsonb_array_length(p_items);

    CREATE TEMP TABLE egress_mapping ON COMMIT DROP AS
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
            COALESCE((elem->>'condition')::TEXT, 'NM') as condition,
            LOWER(COALESCE(elem->>'finish', 'nonfoil')) as finish,
            (idx - 1)::INTEGER as original_index
        FROM jsonb_array_elements(p_items) WITH ORDINALITY AS t(elem, idx)
    ),
    matched_by_id AS (
        SELECT 
            id.original_index,
            cp.printing_id,
            c.card_name as db_card_name,
            cp.set_code as db_set_code,
            cp.is_foil,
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
            cp.is_foil,
            1 as match_priority
        FROM input_data id
        JOIN cards c ON id.name IS NOT NULL AND (
            LOWER(c.card_name) = LOWER(id.name) OR 
            LOWER(c.card_name) LIKE (LOWER(id.name) || ' // %')
        )
        JOIN card_printings cp ON cp.card_id = c.card_id
            AND id.set_code IS NOT NULL AND LOWER(cp.set_code) = LOWER(id.set_code)
            AND id.collector_number IS NOT NULL AND cp.collector_number = id.collector_number
    ),
    matched_by_name_partial AS (
        SELECT 
            id.original_index,
            cp.printing_id,
            c.card_name as db_card_name,
            cp.set_code as db_set_code,
            cp.is_foil,
            2 as match_priority
        FROM input_data id
        JOIN cards c ON id.name IS NOT NULL AND (
            LOWER(c.card_name) = LOWER(id.name) OR 
            LOWER(c.card_name) LIKE (LOWER(id.name) || ' // %')
        )
        JOIN card_printings cp ON cp.card_id = c.card_id
            AND id.set_code IS NOT NULL AND LOWER(cp.set_code) = LOWER(id.set_code)
            AND id.collector_number IS NULL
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
            m.*
        FROM all_matches m
        JOIN input_data id ON m.original_index = id.original_index
        ORDER BY 
            m.original_index,
            m.match_priority,
            CASE 
                WHEN id.finish = 'foil' AND m.is_foil = true THEN 0
                WHEN id.finish = 'nonfoil' AND m.is_foil = false THEN 0
                ELSE 1
            END ASC
    )
    SELECT 
        id.*, 
        bm.printing_id, 
        COALESCE(bm.db_card_name, id.name) as mapped_name,
        COALESCE(bm.db_set_code, id.set_code) as mapped_set_code,
        COALESCE(p.stock, 0) as current_stock
    FROM input_data id
    LEFT JOIN best_matches bm ON id.original_index = bm.original_index
    LEFT JOIN public.products p ON p.printing_id = bm.printing_id 
        AND p.condition = id.condition 
        AND p.finish = id.finish;
        
    RETURN (
        SELECT jsonb_agg(
            jsonb_build_object(
                'original_index', original_index,
                'name', mapped_name,
                'set_code', mapped_set_code,
                'collector_number', collector_number,
                'condition', condition,
                'finish', finish,
                'requested_quantity', quantity,
                'current_stock', current_stock,
                'printing_id', printing_id,
                'status', CASE
                    WHEN printing_id IS NULL THEN 'error_not_found'
                    WHEN current_stock < quantity THEN 'error_insufficient_stock'
                    ELSE 'ok'
                END
            )
        )
        FROM egress_mapping
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.bulk_egress_inventory(p_items jsonb, p_reason text, p_user_id uuid DEFAULT NULL::uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_egress_count INTEGER := 0;
    v_errors TEXT[] := ARRAY[]::TEXT[];
    v_failed_indices INTEGER[] := ARRAY[]::INTEGER[];
    v_total_rows INTEGER;
BEGIN
    IF NOT (
        current_setting('role', true) IN ('postgres', 'supabase_admin')
        OR public.is_admin()
        OR (
            current_setting('role', true) = 'service_role'
            AND (p_user_id IS NULL OR EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id AND role = 'admin'))
        )
    ) THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    v_total_rows := jsonb_array_length(p_items);

    CREATE TEMP TABLE egress_processing ON COMMIT DROP AS
    SELECT 
        (elem->>'printing_id')::UUID as printing_id,
        (elem->>'name')::TEXT as name,
        CASE WHEN (elem->>'requested_quantity') ~ '^[0-9]+$' THEN (elem->>'requested_quantity')::INTEGER ELSE 0 END as quantity,
        (elem->>'condition')::TEXT as condition,
        (elem->>'finish')::TEXT as finish,
        (elem->>'original_index')::INTEGER as original_index
    FROM jsonb_array_elements(p_items) t(elem);

    IF EXISTS (
        SELECT 1 
        FROM egress_processing ep
        LEFT JOIN public.products p ON p.printing_id = ep.printing_id AND p.condition = ep.condition AND p.finish = ep.finish
        WHERE p.printing_id IS NULL OR p.stock < ep.quantity
    ) THEN
        SELECT 
            ARRAY_AGG('Row ' || (ep.original_index + 1) || ' (' || ep.name || '): Insufficient stock. Available: ' || COALESCE(p.stock, 0)),
            ARRAY_AGG(ep.original_index)
        INTO v_errors, v_failed_indices
        FROM egress_processing ep
        LEFT JOIN public.products p ON p.printing_id = ep.printing_id AND p.condition = ep.condition AND p.finish = ep.finish
        WHERE p.printing_id IS NULL OR p.stock < ep.quantity;
        
        RAISE EXCEPTION 'Validation failed: Insufficient stock. %', array_to_string(v_errors, '; ');
    END IF;

    WITH aggregated_data AS (
        SELECT 
            printing_id,
            MAX(name) as name,
            condition,
            finish,
            SUM(quantity) as quantity
        FROM egress_processing
        GROUP BY printing_id, condition, finish
    ),
    updated AS (
        UPDATE public.products p
        SET 
            stock = p.stock - a.quantity,
            updated_at = now()
        FROM aggregated_data a
        WHERE p.printing_id = a.printing_id 
          AND p.condition = a.condition 
          AND p.finish = a.finish
        RETURNING p.printing_id
    )
    SELECT count(*) INTO v_egress_count FROM updated;

    INSERT INTO public.inventory_logs (
        action_type, reason, printing_id, quantity, condition, finish, user_id
    )
    SELECT 
        'EGRESS', p_reason, printing_id, quantity, condition, finish, p_user_id
    FROM egress_processing;

    RETURN jsonb_build_object(
        'egress_count', COALESCE(v_egress_count, 0),
        'total_rows', v_total_rows,
        'status', 'success'
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.bulk_import_inventory(p_items jsonb, p_user_id uuid DEFAULT NULL::uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
SET statement_timeout TO '120s'
AS $function$
DECLARE
    v_imported_count INTEGER := 0;
    v_errors TEXT[] := ARRAY[]::TEXT[];
    v_failed_indices INTEGER[] := ARRAY[]::INTEGER[];
    v_total_rows INTEGER;
BEGIN
    IF NOT (
        current_setting('role', true) IN ('postgres', 'supabase_admin')
        OR public.is_admin()
        OR (
            current_setting('role', true) = 'service_role'
            AND (p_user_id IS NULL OR EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id AND role = 'admin'))
        )
    ) THEN
        RAISE EXCEPTION 'Forbidden: admin access required';
    END IF;

    v_total_rows := jsonb_array_length(p_items);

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
            printing_id, name, game, set_code, set_name, price, stock, condition, finish, language, image_url, rarity, restocked_at
        )
        SELECT 
            a.printing_id, 
            a.name,
            '22',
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

-- ============================================================================
-- 2. RESTRICT EXECUTE GRANTS ON ADMIN RPCs AND TRIGGER FUNCTIONS
-- ============================================================================
REVOKE ALL ON FUNCTION public.update_product_stock(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_product_stock(uuid, integer) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.update_order_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_order_status(uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.soft_delete_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.soft_delete_order(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.delete_order_item_v1(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_order_item_v1(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_inventory_for_export() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_inventory_for_export() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.preview_bulk_egress(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.preview_bulk_egress(jsonb) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.bulk_egress_inventory(jsonb, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bulk_egress_inventory(jsonb, text, uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.bulk_import_inventory(jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bulk_import_inventory(jsonb, uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_adjust_credits(uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_credits(uuid, integer, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_clear_discount_by_rarity(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_clear_discount_by_rarity(text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_clear_discount_by_rarity(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_clear_discount_by_rarity(text, text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.manage_product_offer(uuid, numeric, timestamp with time zone) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manage_product_offer(uuid, numeric, timestamp with time zone) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_search_intelligence(integer, timestamp with time zone, timestamp with time zone, text, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_search_intelligence(integer, timestamp with time zone, timestamp with time zone, text, text, text, text, text, text) TO authenticated, service_role;

-- Trigger functions: not callable directly via PostgREST RPC
REVOKE ALL ON FUNCTION public.handle_event_registration_webhook() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.log_accessory_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_role_escalation() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 3. FIX MUTABLE search_path ON REMAINING PUBLIC FUNCTIONS
-- ============================================================================
ALTER FUNCTION public.admin_adjust_credits(uuid, integer, text) SET search_path = public;
ALTER FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text) SET search_path = public;
ALTER FUNCTION public.admin_apply_discount_by_rarity(text, numeric, timestamp with time zone, boolean, boolean, text, text) SET search_path = public;
ALTER FUNCTION public.admin_clear_discount_by_rarity(text, text) SET search_path = public;
ALTER FUNCTION public.admin_clear_discount_by_rarity(text, text, text) SET search_path = public;
ALTER FUNCTION public.manage_product_offer(uuid, numeric, timestamp with time zone) SET search_path = public;
ALTER FUNCTION public.get_latest_ck_price(uuid, boolean) SET search_path = public;
ALTER FUNCTION public.get_inventory_movements(uuid) SET search_path = public;
ALTER FUNCTION public.handle_event_registration_webhook() SET search_path = public, net, extensions;
ALTER FUNCTION public.handle_new_user() SET search_path = public;
ALTER FUNCTION public.log_accessory_change() SET search_path = public;
ALTER FUNCTION public.handle_updated_at() SET search_path = public;
ALTER FUNCTION public.handle_address_defaults() SET search_path = public;

-- ============================================================================
-- 4. FIX SECURITY DEFINER VIEW & MISSING PUBLIC READ POLICY ON SETS
-- ============================================================================
ALTER VIEW public.products_with_prices SET (security_invoker = true);

DROP POLICY IF EXISTS "Public read access for sets" ON public.sets;
CREATE POLICY "Public read access for sets"
    ON public.sets
    FOR SELECT
    TO public
    USING (true);
