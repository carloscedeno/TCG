-- Fast backfill of card_faces onto SortSwift/TCGplayer MTG card_printings from matching
-- Scryfall dual-faced printings ("<Front> // <Back>") with two-sided artwork.

WITH dfc_cards AS MATERIALIZED (
  SELECT
    card_id,
    lower(split_part(card_name, ' // ', 1)) AS front_name_lower
  FROM public.cards
  WHERE game_id = 22
    AND card_name LIKE '% // %'
),
missing_printings AS MATERIALIZED (
  SELECT
    cp.printing_id,
    cp.card_id,
    lower(c.card_name) AS front_name_lower,
    lower(COALESCE(cp.set_code, '')) AS set_code_lower,
    COALESCE(cp.collector_number, '') AS collector_number
  FROM public.card_printings cp
  JOIN public.cards c ON c.card_id = cp.card_id
  WHERE c.game_id = 22
    AND cp.card_faces IS NULL
    AND EXISTS (
      SELECT 1 FROM dfc_cards d
      WHERE d.card_id = cp.card_id OR d.front_name_lower = lower(c.card_name)
    )
),
scryfall_dfc_matches AS (
  SELECT DISTINCT ON (mp.printing_id)
    mp.printing_id,
    cp2.card_faces
  FROM missing_printings mp
  JOIN dfc_cards d
    ON d.card_id = mp.card_id
    OR d.front_name_lower = mp.front_name_lower
  JOIN public.card_printings cp2
    ON cp2.card_id = d.card_id
   AND cp2.card_faces IS NOT NULL
   AND jsonb_typeof(cp2.card_faces) = 'array'
   AND jsonb_array_length(cp2.card_faces) >= 2
   AND COALESCE(
         cp2.card_faces->1->'image_uris'->>'normal',
         cp2.card_faces->1->'image_uris'->>'large',
         cp2.card_faces->1->'image_uris'->>'png',
         cp2.card_faces->1->>'image_url'
       ) IS NOT NULL
  ORDER BY
    mp.printing_id,
    CASE WHEN lower(COALESCE(cp2.set_code, '')) = mp.set_code_lower
          AND COALESCE(cp2.collector_number, '') = mp.collector_number THEN 0
         WHEN lower(COALESCE(cp2.set_code, '')) = mp.set_code_lower THEN 1
         ELSE 2 END ASC,
    cp2.released_at DESC NULLS LAST
)
UPDATE public.card_printings cp
SET card_faces = m.card_faces
FROM scryfall_dfc_matches m
WHERE cp.printing_id = m.printing_id;
