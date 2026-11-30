-- Migration: Allow global bulk discounts (all rarities + all card types) for a game
-- Description: Removes the "must select a rarity or a type" restriction so admins can run
--              store-wide campaigns (e.g. Cyber Monday). NULL / 'ALL' filters = no filter.

CREATE OR REPLACE FUNCTION public.admin_apply_discount_by_rarity(
    p_rarity text DEFAULT NULL,
    p_discount_percentage numeric DEFAULT 0,
    p_discount_until timestamptz DEFAULT NULL,
    p_overwrite_existing boolean DEFAULT false,
    p_include_foil boolean DEFAULT false,
    p_game text DEFAULT 'MTG',
    p_card_type text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_updated_count integer;
    v_rarity_clean text;
    v_type_clean text;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = auth.uid() AND pr.role = 'admin') THEN
        RAISE EXCEPTION 'Not authorized';
    END IF;

    IF p_discount_percentage <= 0 OR p_discount_percentage > 100 THEN
        RAISE EXCEPTION 'Discount percentage must be greater than 0 and at most 100';
    END IF;

    v_rarity_clean := NULLIF(TRIM(p_rarity), '');
    IF v_rarity_clean IS NOT NULL AND LOWER(v_rarity_clean) = 'all' THEN
        v_rarity_clean := NULL;
    END IF;

    v_type_clean := NULLIF(TRIM(p_card_type), '');
    IF v_type_clean IS NOT NULL AND LOWER(v_type_clean) = 'all' THEN
        v_type_clean := NULL;
    END IF;

    -- Both filters NULL => global discount for the whole game (intentional).

    INSERT INTO public.product_offers_history (product_id, discount_percentage, end_date, is_active, created_by)
    SELECT id, p_discount_percentage, p_discount_until, true, auth.uid()
    FROM public.products
    WHERE stock > 0
      AND price > 0
      AND game = p_game
      AND (v_rarity_clean IS NULL OR LOWER(COALESCE(rarity, '')) = LOWER(v_rarity_clean))
      AND (v_type_clean IS NULL OR type_line ILIKE '%' || v_type_clean || '%')
      AND (p_include_foil = true OR LOWER(COALESCE(finish, 'nonfoil')) = 'nonfoil')
      AND (p_overwrite_existing = true OR (COALESCE(discount_percentage, 0) = 0 AND discount_end_date IS NULL));

    UPDATE public.products
    SET discount_percentage = p_discount_percentage,
        discount_end_date = p_discount_until
    WHERE stock > 0
      AND price > 0
      AND game = p_game
      AND (v_rarity_clean IS NULL OR LOWER(COALESCE(rarity, '')) = LOWER(v_rarity_clean))
      AND (v_type_clean IS NULL OR type_line ILIKE '%' || v_type_clean || '%')
      AND (p_include_foil = true OR LOWER(COALESCE(finish, 'nonfoil')) = 'nonfoil')
      AND (p_overwrite_existing = true OR (COALESCE(discount_percentage, 0) = 0 AND discount_end_date IS NULL));

    GET DIAGNOSTICS v_updated_count = ROW_COUNT;

    RETURN jsonb_build_object('success', true, 'updated_count', v_updated_count);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_clear_discount_by_rarity(
    p_rarity text DEFAULT NULL,
    p_game text DEFAULT 'MTG',
    p_card_type text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_updated_count integer;
    v_rarity_clean text;
    v_type_clean text;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = auth.uid() AND pr.role = 'admin') THEN
        RAISE EXCEPTION 'Not authorized';
    END IF;

    v_rarity_clean := NULLIF(TRIM(p_rarity), '');
    IF v_rarity_clean IS NOT NULL AND LOWER(v_rarity_clean) = 'all' THEN
        v_rarity_clean := NULL;
    END IF;

    v_type_clean := NULLIF(TRIM(p_card_type), '');
    IF v_type_clean IS NOT NULL AND LOWER(v_type_clean) = 'all' THEN
        v_type_clean := NULL;
    END IF;

    -- Both filters NULL => clear every discount of the game (intentional).

    UPDATE public.product_offers_history poh
    SET is_active = false
    FROM public.products p
    WHERE poh.product_id = p.id
      AND poh.is_active = true
      AND p.game = p_game
      AND (v_rarity_clean IS NULL OR LOWER(COALESCE(p.rarity, '')) = LOWER(v_rarity_clean))
      AND (v_type_clean IS NULL OR p.type_line ILIKE '%' || v_type_clean || '%')
      AND (COALESCE(p.discount_percentage, 0) > 0 OR p.discount_end_date IS NOT NULL);

    UPDATE public.products
    SET discount_percentage = 0,
        discount_end_date = null
    WHERE game = p_game
      AND (v_rarity_clean IS NULL OR LOWER(COALESCE(rarity, '')) = LOWER(v_rarity_clean))
      AND (v_type_clean IS NULL OR type_line ILIKE '%' || v_type_clean || '%')
      AND (COALESCE(discount_percentage, 0) > 0 OR discount_end_date IS NOT NULL);

    GET DIAGNOSTICS v_updated_count = ROW_COUNT;

    RETURN jsonb_build_object('success', true, 'updated_count', v_updated_count);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;
