-- Migration: Performance Indexes, Unindexed Foreign Keys & Index Cleanup
-- Date: 2026-11-29

-- ============================================================================
-- 1. HOT CATALOG & HOMEPAGE INDEXES ON public.products
-- ============================================================================
-- Speeds up homepage discounts query (stock > 0 AND discount_percentage > 0 ORDER BY discount_percentage DESC)
CREATE INDEX IF NOT EXISTS idx_products_offers_stock
    ON public.products (discount_percentage DESC)
    WHERE stock > 0 AND discount_percentage > 0;

-- Speeds up catalog availability checks & game-scoped stock queries
CREATE INDEX IF NOT EXISTS idx_products_game_stock
    ON public.products (game, stock)
    WHERE stock > 0;

-- ============================================================================
-- 2. COVERING INDEXES FOR ALL 31 UNINDEXED FOREIGN KEYS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_accessories_category_code ON public.accessories (category_code);
CREATE INDEX IF NOT EXISTS idx_accessories_game_id ON public.accessories (game_id);
CREATE INDEX IF NOT EXISTS idx_accessory_categories_parent_code ON public.accessory_categories (parent_code);
CREATE INDEX IF NOT EXISTS idx_cards_game_id ON public.cards (game_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_accessory_id ON public.cart_items (accessory_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_product_id ON public.cart_items (product_id);
CREATE INDEX IF NOT EXISTS idx_carts_user_id ON public.carts (user_id);
CREATE INDEX IF NOT EXISTS idx_credit_history_admin_id ON public.credit_history (admin_id);
CREATE INDEX IF NOT EXISTS idx_credit_history_user_id ON public.credit_history (user_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event_id ON public.event_registrations (event_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_user_id ON public.event_registrations (user_id);
CREATE INDEX IF NOT EXISTS idx_internal_search_events_user_id ON public.internal_search_events (user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_printing_id ON public.inventory_logs (printing_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_user_id ON public.inventory_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders (user_id);
CREATE INDEX IF NOT EXISTS idx_player_ranking_history_player_ranking_id ON public.player_ranking_history (player_ranking_id);
CREATE INDEX IF NOT EXISTS idx_player_ranking_history_season_id ON public.player_ranking_history (season_id);
CREATE INDEX IF NOT EXISTS idx_player_ranking_history_user_id ON public.player_ranking_history (user_id);
CREATE INDEX IF NOT EXISTS idx_player_rankings_category_id ON public.player_rankings (category_id);
CREATE INDEX IF NOT EXISTS idx_player_rankings_season_id ON public.player_rankings (season_id);
CREATE INDEX IF NOT EXISTS idx_player_rankings_tier_id ON public.player_rankings (tier_id);
CREATE INDEX IF NOT EXISTS idx_player_rankings_user_id ON public.player_rankings (user_id);
CREATE INDEX IF NOT EXISTS idx_product_offers_history_created_by ON public.product_offers_history (created_by);
CREATE INDEX IF NOT EXISTS idx_product_offers_history_product_id ON public.product_offers_history (product_id);
CREATE INDEX IF NOT EXISTS idx_ranking_categories_parent_id ON public.ranking_categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_ranking_categories_season_id ON public.ranking_categories (season_id);
CREATE INDEX IF NOT EXISTS idx_ranking_tiers_category_id ON public.ranking_tiers (category_id);
CREATE INDEX IF NOT EXISTS idx_ranking_tiers_season_id ON public.ranking_tiers (season_id);
CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON public.user_addresses (user_id);

-- ============================================================================
-- 3. DROP DUPLICATE & UNUSED INDEXES
-- ============================================================================
ALTER TABLE public.cart_items DROP CONSTRAINT IF EXISTS cart_items_cart_product_key;

DROP INDEX IF EXISTS public.idx_card_printings_updated_at;
DROP INDEX IF EXISTS public.idx_cards_tcg_attributes;
DROP INDEX IF EXISTS public.idx_mv_unique_cards_game_id;
DROP INDEX IF EXISTS public.idx_order_items_sortswift_reservation_id;
DROP INDEX IF EXISTS public.idx_internal_search_events_resolution_type;
