export type BannerTargetDevice = 'both' | 'desktop' | 'mobile';

export interface BannerWithDevice {
  id?: string;
  title?: string | null;
  subtitle?: string | null;
  image_url: string;
  link_url?: string | null;
  is_active?: boolean | null;
  display_order?: number | null;
  category?: string | null;
  game_code?: string | null;
  target_device?: string | null;
}

export function normalizeBannerTargetDevice(raw?: string | null): BannerTargetDevice {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'desktop' || val === 'mobile' || val === 'both') {
    return val;
  }
  return 'both';
}

export function targetToDeviceChecks(raw?: string | null): {
  showDesktop: boolean;
  showMobile: boolean;
} {
  const target = normalizeBannerTargetDevice(raw);
  return {
    showDesktop: target === 'both' || target === 'desktop',
    showMobile: target === 'both' || target === 'mobile',
  };
}

export function deviceChecksToTarget(showDesktop: boolean, showMobile: boolean): BannerTargetDevice {
  if (showDesktop && showMobile) return 'both';
  if (showDesktop) return 'desktop';
  if (showMobile) return 'mobile';
  return 'both';
}

export function getBannerDeviceLabel(raw?: string | null): string {
  const target = normalizeBannerTargetDevice(raw);
  if (target === 'desktop') return 'DESKTOP';
  if (target === 'mobile') return 'MOBILE';
  return 'DESKTOP + MOBILE';
}

/**
 * Selects banners matching the active viewport while falling back to all
 * available banners if the target device has zero configured creatives yet.
 */
export function filterBannersByDevice<T extends BannerWithDevice>(
  banners: T[],
  isMobileViewport: boolean,
  fallbackToAll = true,
): T[] {
  if (!Array.isArray(banners) || banners.length === 0) return [];
  const matching = banners.filter((banner) => {
    const target = normalizeBannerTargetDevice(banner.target_device);
    return isMobileViewport ? target === 'mobile' || target === 'both' : target === 'desktop' || target === 'both';
  });
  if (matching.length > 0 || !fallbackToAll) {
    return matching;
  }
  return banners;
}
