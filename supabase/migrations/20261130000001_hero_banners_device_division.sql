-- Add Desktop / Mobile division to hero_banners so admins can manage
-- separate responsive creatives while preserving 'both' as a fallback default.

ALTER TABLE public.hero_banners
  ADD COLUMN IF NOT EXISTS target_device text NOT NULL DEFAULT 'both';

ALTER TABLE public.hero_banners
  DROP CONSTRAINT IF EXISTS hero_banners_target_device_check;

ALTER TABLE public.hero_banners
  ADD CONSTRAINT hero_banners_target_device_check
  CHECK (target_device IN ('both', 'desktop', 'mobile'));

CREATE INDEX IF NOT EXISTS idx_hero_banners_active_device
  ON public.hero_banners (category, game_code, is_active, target_device, display_order);
