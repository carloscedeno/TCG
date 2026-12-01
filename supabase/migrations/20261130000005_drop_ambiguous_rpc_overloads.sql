-- Migration: Drop ambiguous RPC overloads causing PostgREST "Could not choose the best candidate function"
-- Description: Cleans up legacy parameter overloads across DEV and PROD so each RPC has a single
--              unambiguous signature (add_to_cart_v2, add_accessory_to_cart_v1,
--              admin_apply_discount_by_rarity, admin_clear_discount_by_rarity).

-- 1. add_to_cart_v2: drop legacy 4-arg (p_user_id) overload with stale ON CONFLICT
DROP FUNCTION IF EXISTS public.add_to_cart_v2(text, integer, text, uuid);

-- Ensure single authoritative 3-arg signature with search_path & language-aware ON CONFLICT
CREATE OR REPLACE FUNCTION public.add_to_cart_v2(
    p_identifier text,
    p_quantity integer,
    p_finish text DEFAULT 'nonfoil'::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
  v_p_finish := LOWER(COALESCE(p_finish, 'nonfoil'));
  v_clean_id := (REGEXP_MATCH(p_identifier, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'))[1];

  IF v_clean_id IS NULL THEN
     RETURN jsonb_build_object('success', false, 'message', 'Identificador no válido: no se encontró UUID');
  END IF;

  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Sesión no válida');
  END IF;

  SELECT id INTO v_product_id
  FROM public.products
  WHERE (id::text = v_clean_id OR (printing_id::text = v_clean_id AND LOWER(COALESCE(finish, 'nonfoil')) = v_p_finish))
  ORDER BY stock DESC, updated_at DESC
  LIMIT 1;

  IF v_product_id IS NULL THEN
    SELECT
      c.card_name, s.set_code, cp.image_url,
      COALESCE(
        CASE WHEN v_p_finish = 'foil' THEN cp.avg_market_price_foil_usd ELSE cp.avg_market_price_usd END,
        0
      ) as mkt_price,
      cp.printing_id
    INTO v_name, v_set_code, v_image_url, v_price, v_printing_id
    FROM public.card_printings cp
    JOIN public.cards c ON cp.card_id = c.card_id
    JOIN public.sets s ON cp.set_id = s.set_id
    WHERE cp.printing_id = v_clean_id::uuid OR cp.card_id = v_clean_id::uuid
    ORDER BY cp.release_date DESC NULLS LAST
    LIMIT 1;

    IF v_name IS NOT NULL THEN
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

  SELECT id INTO v_cart_id FROM public.carts
  WHERE user_id = v_user_id AND is_active = true
  ORDER BY updated_at DESC LIMIT 1;

  IF v_cart_id IS NULL THEN
    INSERT INTO public.carts (user_id, name, is_active)
    VALUES (v_user_id, 'Carrito Principal', true)
    RETURNING id INTO v_cart_id;
  END IF;

  INSERT INTO public.cart_items (cart_id, product_id, quantity, updated_at)
  VALUES (v_cart_id, v_product_id, p_quantity, now())
  ON CONFLICT (cart_id, product_id) DO UPDATE SET
    quantity = public.cart_items.quantity + EXCLUDED.quantity,
    updated_at = now();

  UPDATE public.carts SET updated_at = now() WHERE id = v_cart_id;

  RETURN jsonb_build_object('success', true, 'cart_id', v_cart_id, 'product_id', v_product_id);
END;
$$;

-- 2. add_accessory_to_cart_v1: drop legacy 3-arg overload and keep unified 2-arg signature
DROP FUNCTION IF EXISTS public.add_accessory_to_cart_v1(uuid, integer, uuid);

CREATE OR REPLACE FUNCTION public.add_accessory_to_cart_v1(
    p_accessory_id uuid,
    p_quantity integer DEFAULT 1
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_cart_id uuid;
    v_existing_id uuid;
BEGIN
    SELECT id INTO v_cart_id FROM public.carts
    WHERE user_id = auth.uid() AND is_active = true
    ORDER BY updated_at DESC LIMIT 1;

    IF v_cart_id IS NULL THEN
        INSERT INTO public.carts (user_id, name, is_active)
        VALUES (auth.uid(), 'Carrito Principal', true)
        RETURNING id INTO v_cart_id;
    END IF;

    SELECT id INTO v_existing_id FROM public.cart_items
    WHERE cart_id = v_cart_id AND accessory_id = p_accessory_id;

    IF v_existing_id IS NOT NULL THEN
        UPDATE public.cart_items SET quantity = quantity + p_quantity, updated_at = now() WHERE id = v_existing_id;
    ELSE
        INSERT INTO public.cart_items (cart_id, accessory_id, quantity, updated_at)
        VALUES (v_cart_id, p_accessory_id, p_quantity, now());
    END IF;

    UPDATE public.carts SET updated_at = now() WHERE id = v_cart_id;

    RETURN jsonb_build_object('success', true, 'cart_id', v_cart_id);
END;
$$;

-- 3. admin_apply_discount_by_rarity & admin_clear_discount_by_rarity: drop legacy overloads
DROP FUNCTION IF EXISTS public.admin_apply_discount_by_rarity(text, numeric, timestamptz, boolean, boolean, text);
DROP FUNCTION IF EXISTS public.admin_clear_discount_by_rarity(text, text);
