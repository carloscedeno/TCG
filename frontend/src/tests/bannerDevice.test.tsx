import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  deviceChecksToTarget,
  filterBannersByDevice,
  getBannerDeviceLabel,
  normalizeBannerTargetDevice,
  targetToDeviceChecks,
} from '../utils/bannerDevice';
import { BannerPreviewModal } from '../components/Admin/BannerPreviewModal';
import { BannerManager } from '../components/Admin/BannerManager';
import * as api from '../utils/api';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  Link: ({ children, to }: any) => <a href={to}>{children}</a>,
}));

jest.mock('../utils/api', () => ({
  adminFetchBanners: jest.fn(),
  adminSaveBanner: jest.fn(),
  adminDeleteBanner: jest.fn(),
  uploadAsset: jest.fn(),
  fetchGames: jest.fn(),
}));

describe('Banner Desktop/Mobile division & In-page Preview', () => {
  it('maps checkboxes to target_device and filters desktop vs mobile banners with fallback', () => {
    expect(deviceChecksToTarget(true, true)).toBe('both');
    expect(deviceChecksToTarget(true, false)).toBe('desktop');
    expect(deviceChecksToTarget(false, true)).toBe('mobile');
    expect(normalizeBannerTargetDevice(undefined)).toBe('both');
    expect(targetToDeviceChecks('desktop')).toEqual({ showDesktop: true, showMobile: false });
    expect(targetToDeviceChecks('mobile')).toEqual({ showDesktop: false, showMobile: true });
    expect(getBannerDeviceLabel('mobile')).toBe('MOBILE');

    const pool = [
      { id: 'd1', image_url: 'https://example.com/d1.png', target_device: 'desktop' },
      { id: 'm1', image_url: 'https://example.com/m1.jpg', target_device: 'mobile' },
      { id: 'b1', image_url: 'https://example.com/b1.png', target_device: 'both' },
    ];

    expect(filterBannersByDevice(pool, false).map((b) => b.id)).toEqual(['d1', 'b1']);
    expect(filterBannersByDevice(pool, true).map((b) => b.id)).toEqual(['m1', 'b1']);

    // Falls back gracefully when target viewport has zero dedicated creatives
    const desktopOnly = [{ id: 'd1', image_url: 'https://example.com/d1.png', target_device: 'desktop' }];
    expect(filterBannersByDevice(desktopOnly, true).map((b) => b.id)).toEqual(['d1']);
    expect(filterBannersByDevice(desktopOnly, true, false)).toEqual([]);
  });

  it('switches between Desktop (3.5:1) and Mobile (2:1) previews in-page without navigating', () => {
    const slides = [
      { id: 'd1', title: 'Desktop Hero', image_url: 'https://example.com/desktop.png', target_device: 'desktop', is_active: true },
      { id: 'm1', title: 'Mobile Hero', image_url: 'https://example.com/mobile.jpg', target_device: 'mobile', is_active: true },
    ];

    const onClose = jest.fn();
    render(
      <BannerPreviewModal
        isOpen={true}
        onClose={onClose}
        banners={slides}
        initialDevice="mobile"
        contextLabel="Home Global"
      />
    );

    const frame = screen.getByTestId('preview-viewport-frame');
    expect(frame).toHaveAttribute('data-device', 'mobile');
    expect(screen.getByText('Mobile Hero')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('preview-mode-desktop'));
    expect(screen.getByTestId('preview-viewport-frame')).toHaveAttribute('data-device', 'desktop');
    expect(screen.getByText('Desktop Hero')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Cerrar vista previa'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('lets admins toggle Desktop/Mobile checks on create/edit and opens preview in-page', async () => {
    (api.adminFetchBanners as jest.Mock).mockResolvedValue([
      {
        id: 'b-existing',
        title: 'Banner Home Desktop',
        subtitle: '',
        image_url: 'https://example.com/desktop.png',
        link_url: '/',
        is_active: true,
        display_order: 0,
        category: 'main_hero',
        game_code: null,
        target_device: 'desktop',
      },
    ]);
    (api.adminSaveBanner as jest.Mock).mockImplementation(async (b: any) => ({ ...b, id: 'b-new' }));

    render(<BannerManager scope="global" />);

    await waitFor(() => expect(screen.getByText('Banner Home Desktop')).toBeInTheDocument());

    fireEvent.click(screen.getByTestId('create-banner-btn'));
    const desktopCheck = screen.getByTestId('banner-check-desktop');
    const mobileCheck = screen.getByTestId('banner-check-mobile');
    expect(desktopCheck).toHaveAttribute('aria-checked', 'true');
    expect(mobileCheck).toHaveAttribute('aria-checked', 'true');

    // Uncheck Desktop -> keeps Mobile-only check active
    fireEvent.click(desktopCheck);
    expect(desktopCheck).toHaveAttribute('aria-checked', 'false');
    expect(mobileCheck).toHaveAttribute('aria-checked', 'true');

    // Trying to uncheck the last checked option (Mobile) keeps at least one active
    fireEvent.click(mobileCheck);
    expect(mobileCheck).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByText('Cancelar'));
    fireEvent.click(screen.getByTestId('open-banner-preview-btn'));
    expect(screen.getByTestId('banner-preview-modal')).toBeInTheDocument();
  });
});
