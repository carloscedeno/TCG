import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Save,
  X,
  Image as ImageIcon,
  ChevronLeft,
  Eye,
  EyeOff,
  Link as LinkIcon,
  Monitor,
  Smartphone,
  Check,
} from 'lucide-react';
import { adminFetchBanners, adminSaveBanner, adminDeleteBanner, uploadAsset, fetchGames } from '../../utils/api';
import type { BannerTargetDevice, BannerWithDevice } from '../../utils/bannerDevice';
import {
  deviceChecksToTarget,
  getBannerDeviceLabel,
  normalizeBannerTargetDevice,
  targetToDeviceChecks,
} from '../../utils/bannerDevice';
import { BannerPreviewModal } from './BannerPreviewModal';

interface Game {
  game_id: number;
  game_name: string;
  game_code: string;
}

interface BannerManagerProps {
  scope: 'global' | 'tcg';
}

const FEATURED_TCG_CODES = ['MTG', 'POKEMON', 'PKM', 'YUGIOH', 'YGO', 'RFB', 'ONEPIECE', 'OPC', 'DGM', 'GND', 'FAB'];
const MAX_BANNERS_PER_DEVICE = 5;

export const BannerManager: React.FC<BannerManagerProps> = ({ scope }) => {
  const navigate = useNavigate();
  const isTcg = scope === 'tcg';

  const [banners, setBanners] = useState<BannerWithDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerWithDevice | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [games, setGames] = useState<Game[]>([]);
  const [gameFilter, setGameFilter] = useState<string>('');
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'desktop' | 'mobile'>('all');

  const [previewState, setPreviewState] = useState<{
    isOpen: boolean;
    initialDevice: 'desktop' | 'mobile';
    initialBannerId?: string;
    singleBannerOnly?: boolean;
    customSlides?: BannerWithDevice[];
  }>({ isOpen: false, initialDevice: 'desktop' });

  useEffect(() => {
    loadBanners();
    if (isTcg) {
      loadGames();
    }
  }, [isTcg]);

  const loadGames = async () => {
    try {
      const data = await fetchGames();
      const filtered = (data || []).filter((g: Game) => FEATURED_TCG_CODES.includes(g.game_code));
      const unique = filtered.reduce((acc: Game[], current: Game) => {
        const isDuplicate = acc.find(
          (g) =>
            (g.game_code === 'PKM' && current.game_code === 'POKEMON') ||
            (g.game_code === 'POKEMON' && current.game_code === 'PKM') ||
            (g.game_code === 'YGO' && current.game_code === 'YUGIOH') ||
            (g.game_code === 'YUGIOH' && current.game_code === 'YGO') ||
            (g.game_code === 'OPC' && current.game_code === 'ONEPIECE') ||
            (g.game_code === 'ONEPIECE' && current.game_code === 'OPC')
        );
        if (!isDuplicate) acc.push(current);
        return acc;
      }, []);

      setGames(unique);
      if (unique.length > 0) {
        setGameFilter(unique[0].game_code);
      }
    } catch (error) {
      console.error('Error loading games:', error);
    }
  };

  const loadBanners = async () => {
    try {
      setLoading(true);
      const data = await adminFetchBanners();
      const scoped = (data || []).filter((b: any) => (isTcg ? b.game_code !== null : !b.game_code));
      setBanners(scoped);
    } catch (error) {
      console.error('Error loading banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const scopedBanners = useMemo(() => {
    if (!isTcg) return banners;
    return banners.filter((b) => b.game_code === gameFilter);
  }, [banners, isTcg, gameFilter]);

  const desktopCount = useMemo(
    () => scopedBanners.filter((b) => normalizeBannerTargetDevice(b.target_device) !== 'mobile').length,
    [scopedBanners]
  );

  const mobileCount = useMemo(
    () => scopedBanners.filter((b) => normalizeBannerTargetDevice(b.target_device) !== 'desktop').length,
    [scopedBanners]
  );

  const visibleBanners = useMemo(() => {
    if (deviceFilter === 'all') return scopedBanners;
    return scopedBanners.filter((b) => {
      const t = normalizeBannerTargetDevice(b.target_device);
      return deviceFilter === 'desktop' ? t !== 'mobile' : t !== 'desktop';
    });
  }, [scopedBanners, deviceFilter]);

  const handleCreate = () => {
    const defaultTarget: BannerTargetDevice =
      deviceFilter === 'desktop' || deviceFilter === 'mobile' ? deviceFilter : 'both';

    if (defaultTarget !== 'mobile' && desktopCount >= MAX_BANNERS_PER_DEVICE && mobileCount >= MAX_BANNERS_PER_DEVICE) {
      alert(`Se alcanzó el máximo de ${MAX_BANNERS_PER_DEVICE} banners por dispositivo en esta sección.`);
      return;
    }

    setEditingBanner({
      title: '',
      subtitle: '',
      image_url: '',
      link_url: '',
      is_active: true,
      display_order: scopedBanners.length,
      category: 'main_hero',
      game_code: isTcg ? gameFilter : null,
      target_device: defaultTarget,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (banner: BannerWithDevice) => {
    setEditingBanner({
      ...banner,
      target_device: normalizeBannerTargetDevice(banner.target_device),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de eliminar este banner?')) return;
    try {
      await adminDeleteBanner(id);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (error) {
      console.error('Error deleting banner:', error);
      alert('Error al eliminar banner');
    }
  };

  const handleSave = async () => {
    if (!editingBanner || !editingBanner.image_url) {
      alert('La imagen es obligatoria');
      return;
    }

    const payload = {
      ...editingBanner,
      target_device: normalizeBannerTargetDevice(editingBanner.target_device),
    };

    try {
      setSaving(true);
      const saved = await adminSaveBanner(payload);
      if (editingBanner.id) {
        setBanners((prev) => prev.map((b) => (b.id === saved.id ? saved : b)));
      } else {
        setBanners((prev) => [...prev, saved]);
      }
      setIsModalOpen(false);
      setEditingBanner(null);
    } catch (error) {
      console.error('Error saving banner:', error);
      alert('Error al guardar banner');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const url = await uploadAsset(file, 'banners');
      if (editingBanner) {
        setEditingBanner({ ...editingBanner, image_url: url });
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Error al subir imagen');
    } finally {
      setUploading(false);
    }
  };

  const toggleActive = async (banner: BannerWithDevice) => {
    try {
      const updated = { ...banner, is_active: !banner.is_active };
      await adminSaveBanner(updated);
      setBanners((prev) => prev.map((b) => (b.id === banner.id ? updated : b)));
    } catch (error) {
      console.error('Error toggling active:', error);
    }
  };

  const toggleEditingDeviceCheck = (device: 'desktop' | 'mobile') => {
    if (!editingBanner) return;
    const { showDesktop, showMobile } = targetToDeviceChecks(editingBanner.target_device);
    let nextDesktop = showDesktop;
    let nextMobile = showMobile;

    if (device === 'desktop') {
      if (showDesktop && !showMobile) return; // Require at least one target device
      nextDesktop = !showDesktop;
    } else {
      if (showMobile && !showDesktop) return;
      nextMobile = !showMobile;
    }

    setEditingBanner({
      ...editingBanner,
      target_device: deviceChecksToTarget(nextDesktop, nextMobile),
    });
  };

  const openCarouselPreview = (device?: 'desktop' | 'mobile') => {
    setPreviewState({
      isOpen: true,
      initialDevice: device || (deviceFilter === 'mobile' ? 'mobile' : 'desktop'),
      singleBannerOnly: false,
      customSlides: undefined,
    });
  };

  const openSingleBannerPreview = (banner: BannerWithDevice) => {
    const t = normalizeBannerTargetDevice(banner.target_device);
    setPreviewState({
      isOpen: true,
      initialDevice: t === 'mobile' ? 'mobile' : 'desktop',
      initialBannerId: banner.id,
      singleBannerOnly: true,
      customSlides: [banner],
    });
  };

  const { showDesktop: editDesktopChecked, showMobile: editMobileChecked } = targetToDeviceChecks(
    editingBanner?.target_device
  );

  const recommendedRatioLabel = useMemo(() => {
    if (editDesktopChecked && editMobileChecked) {
      return '1920×540 o 1750×500 (Desktop + zona central 1000×500 para Mobile)';
    }
    if (editMobileChecked) {
      return '1100×540 o 800×400 recomendado (Proporción Mobile 2:1)';
    }
    return '1920×540 o 1750×500 recomendado (Proporción Desktop 3.5:1)';
  }, [editDesktopChecked, editMobileChecked]);

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="space-y-2">
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest group"
            >
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Volver al Panel
            </button>
            <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase">
              {isTcg ? (
                <>
                  Banners <span className="text-geeko-purple">por TCG</span>
                </>
              ) : (
                <>
                  Gestión de <span className="text-white">Banners</span>
                </>
              )}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.15em] text-slate-400">
              <span>Desktop ({desktopCount}/{MAX_BANNERS_PER_DEVICE})</span>
              <span className="text-slate-600">·</span>
              <span className="text-geeko-cyan">Mobile ({mobileCount}/{MAX_BANNERS_PER_DEVICE})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openCarouselPreview()}
              data-testid="open-banner-preview-btn"
              className="flex items-center justify-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/15 text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
            >
              <Monitor size={16} className="text-geeko-cyan" />
              Vista Previa
            </button>

            <button
              type="button"
              onClick={handleCreate}
              data-testid="create-banner-btn"
              className={`flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all ${
                isTcg
                  ? 'bg-geeko-purple text-white shadow-[0_0_30px_rgba(168,85,247,0.3)]'
                  : 'bg-white text-black shadow-[0_0_30px_rgba(34,211,238,0.3)]'
              }`}
            >
              <Plus size={18} />
              {isTcg ? 'Nuevo Banner TCG' : 'Nuevo Banner'}
            </button>
          </div>
        </div>

        {/* TCG Selector Tabs */}
        {isTcg && (
          <div className="flex flex-wrap items-center gap-3 mb-5 bg-slate-900/20 p-2 rounded-[2rem] border border-white/5">
            {games.map((game) => (
              <button
                key={game.game_code}
                onClick={() => setGameFilter(game.game_code)}
                className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  gameFilter === game.game_code
                    ? 'bg-geeko-purple text-white shadow-lg'
                    : 'text-slate-500 hover:text-white'
                }`}
              >
                {game.game_name}
              </button>
            ))}
          </div>
        )}

        {/* Device Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex items-center gap-1.5 bg-slate-900/50 p-1.5 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setDeviceFilter('all')}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                deviceFilter === 'all' ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Todos ({scopedBanners.length})
            </button>
            <button
              type="button"
              onClick={() => setDeviceFilter('desktop')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                deviceFilter === 'desktop' ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor size={13} />
              Desktop ({desktopCount})
            </button>
            <button
              type="button"
              onClick={() => setDeviceFilter('mobile')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                deviceFilter === 'mobile' ? 'bg-geeko-cyan text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone size={13} />
              Mobile ({mobileCount})
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
            <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest animate-pulse">
              Sincronizando Banners...
            </p>
          </div>
        ) : visibleBanners.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/20 border-2 border-dashed border-white/5 rounded-[2.5rem]">
            <ImageIcon className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-500 uppercase tracking-tighter">
              No hay banners {deviceFilter !== 'all' ? `para ${deviceFilter}` : isTcg ? `para ${gameFilter}` : 'configurados'}
            </h3>
            <p className="text-slate-400 text-xs mt-2 font-medium">
              Crea un banner y selecciona su check de Desktop o Mobile.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {visibleBanners.map((banner) => {
              const target = normalizeBannerTargetDevice(banner.target_device);
              return (
                <div
                  key={banner.id}
                  className="group relative bg-slate-900/40 border border-white/5 rounded-[2rem] overflow-hidden hover:border-white/30 transition-all flex flex-col"
                >
                  {/* Preview Image */}
                  <div className="aspect-video w-full relative overflow-hidden bg-black">
                    <img
                      src={banner.image_url}
                      alt={banner.title || 'Banner'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-75 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                    {/* Device Division Badge */}
                    <div className="absolute top-4 left-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border backdrop-blur-md ${
                          target === 'mobile'
                            ? 'bg-geeko-cyan/20 text-geeko-cyan border-geeko-cyan/40'
                            : target === 'desktop'
                            ? 'bg-purple-500/20 text-purple-200 border-purple-400/40'
                            : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                        }`}
                      >
                        {target === 'mobile' ? <Smartphone size={11} /> : <Monitor size={11} />}
                        {getBannerDeviceLabel(target)}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      <button
                        onClick={() => toggleActive(banner)}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all shadow-lg ${
                          banner.is_active
                            ? isTcg
                              ? 'bg-geeko-purple text-white border-purple-400 shadow-purple-500/20'
                              : 'bg-white text-black border-cyan-400 shadow-cyan-500/20'
                            : 'bg-slate-800 text-slate-400 border-white/10 shadow-black'
                        }`}
                      >
                        {banner.is_active ? (
                          <span className="flex items-center gap-1">
                            <Eye size={12} /> ON
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <EyeOff size={12} /> OFF
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Order Badge */}
                    <div className="absolute bottom-4 left-4 flex gap-2">
                      <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded-lg text-[10px] font-black text-white">
                        # {banner.display_order}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-black italic uppercase tracking-tighter mb-1 line-clamp-1">
                        {banner.title || 'Sin Título'}
                      </h3>
                      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest line-clamp-2 mb-4">
                        {banner.subtitle || 'Sin Subtítulo'}
                      </p>

                      {banner.link_url && (
                        <div className="flex items-center gap-2 text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                          <LinkIcon size={12} className="text-white" />
                          <span className="truncate">{banner.link_url}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 mt-6 pt-6 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => handleEdit(banner)}
                        className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => openSingleBannerPreview(banner)}
                        title="Vista previa Mobile / Desktop"
                        className="bg-geeko-cyan/10 hover:bg-geeko-cyan/20 border border-geeko-cyan/30 p-3 rounded-xl text-geeko-cyan transition-all flex items-center gap-1.5 text-[10px] font-black uppercase"
                      >
                        <Smartphone size={14} />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => banner.id && handleDelete(banner.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 p-3 rounded-xl text-red-500 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Edit/Create Modal */}
        {isModalOpen && editingBanner && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-[#0a0a0a] border border-white/10 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">
                  {editingBanner.id ? 'Editar' : 'Nuevo'}{' '}
                  <span className={isTcg ? 'text-geeko-purple' : 'text-white'}>
                    {isTcg ? `Banner (${gameFilter})` : 'Banner'}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-500 hover:text-white transition-colors bg-white/5 p-2 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto space-y-6 custom-scrollbar">
                {/* Device Division Checks */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                    División por Dispositivo (editable luego)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={editDesktopChecked}
                      data-testid="banner-check-desktop"
                      onClick={() => toggleEditingDeviceCheck('desktop')}
                      className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${
                        editDesktopChecked
                          ? 'bg-purple-500/15 border-purple-400/60 text-white'
                          : 'bg-slate-900/40 border-white/10 text-slate-400 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Monitor size={18} className={editDesktopChecked ? 'text-purple-300' : 'text-slate-500'} />
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider">Desktop (Web)</p>
                          <p className="text-[10px] text-slate-400">1920×540 / 1750×500 (3.5:1)</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                          editDesktopChecked ? 'bg-purple-400 border-purple-300 text-black' : 'border-white/20'
                        }`}
                      >
                        {editDesktopChecked && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={editMobileChecked}
                      data-testid="banner-check-mobile"
                      onClick={() => toggleEditingDeviceCheck('mobile')}
                      className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${
                        editMobileChecked
                          ? 'bg-geeko-cyan/15 border-geeko-cyan/60 text-white'
                          : 'bg-slate-900/40 border-white/10 text-slate-400 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Smartphone size={18} className={editMobileChecked ? 'text-geeko-cyan' : 'text-slate-500'} />
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider">Mobile (Teléfono)</p>
                          <p className="text-[10px] text-slate-400">1100×540 / 800×400 (2:1)</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                          editMobileChecked ? 'bg-geeko-cyan border-geeko-cyan text-black' : 'border-white/20'
                        }`}
                      >
                        {editMobileChecked && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Image Upload Area */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      Imagen del Banner ({recommendedRatioLabel})
                    </label>
                    {editingBanner.image_url && (
                      <button
                        type="button"
                        onClick={() => openSingleBannerPreview(editingBanner)}
                        className="text-[10px] font-black uppercase tracking-wider text-geeko-cyan hover:underline flex items-center gap-1"
                      >
                        <Smartphone size={12} /> Probar Preview Mobile / Desktop
                      </button>
                    )}
                  </div>
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 group">
                    {editingBanner.image_url ? (
                      <>
                        <img src={editingBanner.image_url} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <label className="bg-white text-black px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest cursor-pointer hover:scale-105 transition-all">
                            Cambiar Imagen
                            <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                          </label>
                        </div>
                      </>
                    ) : (
                      <>
                        {uploading ? (
                          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <ImageIcon className="text-slate-700" size={40} />
                            <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest cursor-pointer transition-all">
                              Subir Imagen
                              <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                            </label>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Título Principal</label>
                    <input
                      type="text"
                      value={editingBanner.title || ''}
                      onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                      className="w-full bg-slate-900/50 border border-white/5 p-4 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-white/50 transition-all"
                      placeholder="Ej: SECRETS OF STRIXHAVEN"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Subtítulo / Estado</label>
                    <input
                      type="text"
                      value={editingBanner.subtitle || ''}
                      onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                      className="w-full bg-slate-900/50 border border-white/5 p-4 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-white/50 transition-all"
                      placeholder="Ej: YA DISPONIBLE"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">URL de Destino (Link)</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <input
                      type="text"
                      value={editingBanner.link_url || ''}
                      onChange={(e) => setEditingBanner({ ...editingBanner, link_url: e.target.value })}
                      className="w-full bg-slate-900/50 border border-white/5 p-4 pl-12 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-white/50 transition-all"
                      placeholder="https://geekorium.shop/..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Orden de Visualización</label>
                    <input
                      type="number"
                      value={editingBanner.display_order ?? 0}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, display_order: parseInt(e.target.value, 10) || 0 })
                      }
                      className="w-full bg-slate-900/50 border border-white/5 p-4 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estado</label>
                    <button
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, is_active: !editingBanner.is_active })}
                      className={`w-full p-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-3 ${
                        editingBanner.is_active
                          ? 'bg-white/10 border-white/20 text-white'
                          : 'bg-slate-900/50 border-white/5 text-slate-500'
                      }`}
                    >
                      {editingBanner.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                      {editingBanner.is_active ? 'Banner Visible' : 'Banner Oculto'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-8 border-t border-white/5 bg-black/40 flex flex-wrap items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-4 bg-white/5 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || uploading}
                  className={`flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 ${
                    isTcg
                      ? 'bg-geeko-purple text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                      : 'bg-white text-black shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                  }`}
                >
                  <Save size={16} />
                  {saving ? 'Guardando...' : 'Guardar Banner'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* In-Page Preview Modal */}
        <BannerPreviewModal
          isOpen={previewState.isOpen}
          onClose={() => setPreviewState((prev) => ({ ...prev, isOpen: false }))}
          banners={previewState.customSlides || scopedBanners}
          initialDevice={previewState.initialDevice}
          initialBannerId={previewState.initialBannerId}
          singleBannerOnly={previewState.singleBannerOnly}
          contextLabel={isTcg ? `TCG: ${gameFilter || 'Selección'}` : 'Home Global'}
        />
      </div>
    </div>
  );
};
