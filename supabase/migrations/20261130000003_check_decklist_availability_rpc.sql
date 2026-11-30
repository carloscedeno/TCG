-- Migration: Check Decklist Availability RPC (Verificador de Lista / Moxfield Multi-Search)
-- Safely matches up to 250 card names (case-insensitive, DFC front-face & parenthetical suffix tolerant)
-- against active inventory (stock > 0), returning all available printings/languages/finishes.

CREATE OR REPLACE FUNCTION public.check_decklist_availability(
    p_card_names text[],
    p_game text DEFAULT NULL::text
)
RETURNS TABLE(
    requested_name text,
    product_id uuid,
    printing_id text,
    card_name text,
    game text,
    set_code text,
    set_name text,
    collector_number text,
    rarity text,
    finish text,
    condition text,
    language text,
    stock integer,
    price numeric,
    original_price numeric,
    discount_percentage numeric,
    image_url text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_game_code text;
    v_clean_names text[];
BEGIN
    IF p_card_names IS NULL OR array_length(p_card_names, 1) IS NULL THEN
        RETURN;
    END IF;

    -- Sanitize & cap input array to 250 unique non-empty names <= 140 chars
    v_clean_names := ARRAY(
        SELECT DISTINCT LOWER(TRIM(n))
        FROM unnest(p_card_names) AS t(n)
        WHERE TRIM(COALESCE(n, '')) <> ''
          AND length(TRIM(n)) <= 140
        LIMIT 250
    );

    IF v_clean_names IS NULL OR array_length(v_clean_names, 1) IS NULL THEN
        RETURN;
    END IF;

    IF p_game IS NOT NULL AND TRIM(p_game) <> '' THEN
        IF p_game ILIKE 'Magic%' OR UPPER(p_game) = 'MTG' THEN
            v_game_code := 'MTG';
        ELSIF p_game ILIKE 'Poke%' OR UPPER(p_game) IN ('PKM', 'POKEMON') THEN
            v_game_code := 'PKM';
        ELSIF p_game ILIKE 'One%' OR UPPER(p_game) IN ('OPC', 'ONEPIECE') THEN
            v_game_code := 'OPC';
        ELSIF p_game ILIKE 'Digi%' OR UPPER(p_game) IN ('DGM', 'DIGIMON') THEN
            v_game_code := 'DGM';
        ELSIF p_game ILIKE 'Yu-Gi%' OR UPPER(p_game) IN ('YGO', 'YUGIOH') THEN
            v_game_code := 'YGO';
        ELSIF p_game ILIKE 'Flesh%' OR UPPER(p_game) = 'FAB' THEN
            v_game_code := 'FAB';
        ELSIF p_game ILIKE 'Rift%' OR UPPER(p_game) = 'RFB' THEN
            v_game_code := 'RFB';
        ELSIF p_game ILIKE 'Gundam%' OR UPPER(p_game) = 'GND' THEN
            v_game_code := 'GND';
        ELSE
            v_game_code := UPPER(TRIM(p_game));
        END IF;
    END IF;

    RETURN QUERY
    WITH req AS (
        SELECT unnest(v_clean_names) AS req_name
    ),
    active_products AS (
        SELECT
            p.id,
            p.printing_id,
            p.name,
            LOWER(TRIM(p.name)) AS norm_name,
            LOWER(TRIM(REGEXP_REPLACE(p.name, '\s*\([^)]*\)\s*$', ''))) AS stripped_name,
            LOWER(TRIM(SPLIT_PART(p.name, ' // ', 1))) AS front_face_name,
            p.game,
            p.set_code,
            p.set_name,
            cp.collector_number,
            p.rarity,
            COALESCE(p.finish, 'nonfoil') AS finish,
            COALESCE(p.condition, 'NM') AS condition,
            COALESCE(p.language, 'EN') AS language,
            p.stock,
            CASE
                WHEN p.discount_percentage > 0 AND (p.discount_end_date IS NULL OR p.discount_end_date > now())
                    THEN ROUND(p.price * (1 - p.discount_percentage / 100.0), 2)
                ELSE p.price
            END AS eff_price,
            p.price AS orig_price,
            COALESCE(p.discount_percentage, 0) AS discount_pct,
            p.image_url
        FROM public.products p
        LEFT JOIN public.card_printings cp ON cp.printing_id = p.printing_id
        WHERE p.stock > 0
          AND (
              v_game_code IS NULL
              OR p.game = v_game_code
              OR (v_game_code = 'MTG' AND p.game IN ('Magic', '22'))
              OR (v_game_code = 'PKM' AND p.game IN ('Pokemon', 'POKEMON'))
              OR (v_game_code = 'OPC' AND p.game IN ('One Piece', 'ONEPIECE'))
              OR (v_game_code = 'DGM' AND p.game IN ('Digimon', 'DIGIMON'))
              OR (v_game_code = 'YGO' AND p.game IN ('Yu-Gi-Oh', 'Yu-Gi-Oh!'))
          )
    )
    SELECT
        r.req_name::text AS requested_name,
        ap.id AS product_id,
        ap.printing_id::text AS printing_id,
        ap.name::text AS card_name,
        ap.game::text AS game,
        ap.set_code::text AS set_code,
        ap.set_name::text AS set_name,
        ap.collector_number::text AS collector_number,
        ap.rarity::text AS rarity,
        ap.finish::text AS finish,
        ap.condition::text AS condition,
        ap.language::text AS language,
        ap.stock::integer AS stock,
        ap.eff_price::numeric AS price,
        ap.orig_price::numeric AS original_price,
        ap.discount_pct::numeric AS discount_percentage,
        ap.image_url::text AS image_url
    FROM req r
    JOIN active_products ap
      ON ap.norm_name = r.req_name
      OR ap.stripped_name = r.req_name
      OR ap.front_face_name = r.req_name
      OR ap.front_face_name = LOWER(TRIM(SPLIT_PART(r.req_name, ' // ', 1)))
    ORDER BY
        r.req_name ASC,
        ap.eff_price ASC NULLS LAST,
        ap.stock DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.check_decklist_availability(text[], text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_decklist_availability(text[], text) TO anon, authenticated, service_role;
