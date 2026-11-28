-- Add partial DESC (NULLS FIRST) index on card_printings.updated_at:
-- PostgREST `order=updated_at.desc` generates `ORDER BY updated_at DESC` (NULLS FIRST by default),
-- so the previous `(updated_at DESC NULLS LAST)` index could not satisfy the sort and forced a full Seq Scan.
CREATE INDEX IF NOT EXISTS idx_card_printings_updated_at_desc
ON public.card_printings (updated_at DESC)
WHERE updated_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_orders_created_at_desc
ON public.orders (created_at DESC);
