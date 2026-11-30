import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Monitor, Smartphone, X, Image as ImageIcon } from 'lucide-react';
import type { BannerWithDevice } from '../../utils/bannerDevice';
import { filterBannersByDevice, getBannerDeviceLabel, normalizeBannerTargetDevice } from '../../utils/bannerDevice';

interface BannerPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  banners: BannerWithDevice[];
  initialDevice?: 'desktop' | 'mobile';
  initialBannerId?: string;
  singleBannerOnly?: boolean;
  contextLabel?: string;
}

export const BannerPreviewModal: React.FC<BannerPreviewModalProps> = ({
  isOpen,
  onClose,
  banners,
  initialDevice = 'mobile',
  initialBannerId,
  singleBannerOnly = false,
  contextLabel = 'Home Global',
}) => {
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>(initialDevice);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setPreviewDevice(initialDevice);
    setSlideIndex(0);
  }, [isOpen, initialDevice, initialBannerId]);

  const deviceSlides = useMemo(() => {
    if (singleBannerOnly) return banners;
    const activeOnly = banners.filter((b) => b.is_active !== false);
    const pool = activeOnly.length > 0 ? activeOnly : banners;
    return filterBannersByDevice(pool, previewDevice === 'mobile', false);
  }, [banners, previewDevice, singleBannerOnly]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialBannerId) {
      const idx = deviceSlides.findIndex((b) => b.id === initialBannerId);
      if (idx >= 0) {
        setSlideIndex(idx);
        return;
      }
    }
    setSlideIndex(0);
  }, [isOpen, previewDevice, initialBannerId, deviceSlides]);

  if (!isOpen) return null;

  const activeSlide = deviceSlides[slideIndex] || deviceSlides[0];
  const isMobile = previewDevice === 'mobile';
  const targetForSingle = singleBannerOnly && activeSlide ? normalizeBannerTargetDevice(activeSlide.target_device) : null;
  const hiddenOnCurrentPreview =
    targetForSingle &&
    ((isMobile && targetForSingle === 'desktop') || (!isMobile && targetForSingle === 'mobile'));

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Vista Previa de Banners"
      data-testid="banner-preview-modal"
    >
      <div className="bg-[#0a0c10] border border-white/10 w-full max-w-6xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header & Device Switcher */}
        <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/50">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-geeko-cyan">
              Vista Previa In-Page · {contextLabel}
            </p>
            <h3 className="text-lg font-black uppercase tracking-tight text-white">
              Simulador Mobile / Desktop
            </h3>
          </div>

          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              data-testid="preview-mode-desktop"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                !isMobile
                  ? 'bg-white text-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor size={15} />
              Desktop (3.5:1)
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              data-testid="preview-mode-mobile"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                isMobile
                  ? 'bg-geeko-cyan text-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={15} />
              Mobile (2:1)
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista previa"
            className="text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full border border-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Simulated Storefront Stage */}
        <div className="p-5 sm:p-8 overflow-y-auto flex-1 bg-[#050608] flex flex-col items-center justify-start gap-5 custom-scrollbar">
          {hiddenOnCurrentPreview && (
            <div className="w-full max-w-4xl px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-bold text-center">
              Nota: Este banner está marcado como "{getBannerDeviceLabel(activeSlide?.target_device)}", por lo que en {isMobile ? 'Mobile' : 'Desktop'} no se mostrará en vivo (estás viendo cómo encajaría su recorte).
            </div>
          )}

          {deviceSlides.length === 0 ? (
            <div className="w-full max-w-3xl py-16 rounded-2xl border-2 border-dashed border-white/10 bg-slate-900/30 flex flex-col items-center justify-center gap-3 text-center px-6">
              <ImageIcon size={36} className="text-slate-600" />
              <p className="text-sm font-black uppercase tracking-wider text-slate-400">
                No hay banners configurados para {isMobile ? 'Mobile' : 'Desktop'}
              </p>
              <p className="text-xs text-slate-500 max-w-md">
                Activa el check de "{isMobile ? 'Teléfono (Mobile)' : 'Escritorio (Desktop)'}" en algún banner o sube uno nuevo para esta vista.
              </p>
            </div>
          ) : (
            <div
              data-testid="preview-viewport-frame"
              data-device={previewDevice}
              className={`transition-all duration-300 bg-[#080a0f] border border-white/15 shadow-2xl overflow-hidden ${
                isMobile
                  ? 'w-full max-w-[390px] rounded-[2rem] p-3 ring-4 ring-white/5'
                  : 'w-full max-w-[1040px] rounded-2xl p-5'
              }`}
            >
              {/* Mock Browser / Phone Top Bar */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-geeko-cyan inline-block" />
                  <span>Geekorium Storefront · {isMobile ? '390px Mobile' : 'Desktop 3.5:1'}</span>
                </div>
                <span className="text-slate-400">
                  {activeSlide ? getBannerDeviceLabel(activeSlide.target_device) : ''} · Slide {slideIndex + 1}/{deviceSlides.length}
                </span>
              </div>

              {/* Optional Title/Subtitle rendered ABOVE banner just like HeroSection */}
              {(activeSlide?.title || activeSlide?.subtitle) && (
                <div className="px-1 mb-2.5">
                  {activeSlide.title && (
                    <h4 className={`font-black text-white leading-tight ${isMobile ? 'text-base' : 'text-xl'}`}>
                      {activeSlide.title}
                    </h4>
                  )}
                  {activeSlide.subtitle && (
                    <p className="text-xs text-neutral-400 font-medium mt-0.5">{activeSlide.subtitle}</p>
                  )}
                </div>
              )}

              {/* Exact HeroSection Aspect Box */}
              <div className="relative group rounded-2xl overflow-hidden border border-white/10 bg-[#050505]">
                <div className={`w-full ${isMobile ? 'aspect-[2/1]' : 'aspect-[3.5/1]'}`}>
                  {activeSlide?.image_url ? (
                    <img
                      src={activeSlide.image_url}
                      alt={activeSlide.title || 'Banner Preview'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-500 text-xs font-bold uppercase">
                      Sin imagen cargada aún
                    </div>
                  )}
                </div>

                {deviceSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev - 1 + deviceSlides.length) % deviceSlides.length)}
                      aria-label="Slide anterior"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 border border-white/15 flex items-center justify-center text-white hover:border-geeko-cyan"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % deviceSlides.length)}
                      aria-label="Slide siguiente"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 border border-white/15 flex items-center justify-center text-white hover:border-geeko-cyan"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {deviceSlides.map((_, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => setSlideIndex(idx)}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === slideIndex ? 'w-6 bg-geeko-cyan' : 'w-2.5 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Subtle Catalog Strip Context below banner */}
              <div className={`mt-4 grid gap-2.5 opacity-45 ${isMobile ? 'grid-cols-2' : 'grid-cols-5'}`}>
                {Array.from({ length: isMobile ? 2 : 5 }).map((_, idx) => (
                  <div key={idx} className="h-16 rounded-xl bg-white/5 border border-white/10" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
