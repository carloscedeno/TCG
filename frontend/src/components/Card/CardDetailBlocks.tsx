import React, { useState, useEffect, useMemo } from 'react';
import { X, ShoppingCart, RotateCw, Loader2, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { CardImage } from './CardImage';
import { normalizeGameCode, getTcgConfig } from '../../config/tcgRegistry';
import { getLanguageBadgeLabel, normalizeLanguageCode, getScryfallSetCode } from '../../utils/cardLanguage';

const MTG_LEGALITY_FORMATS: { key: string; label: string }[] = [
    { key: 'standard', label: 'STANDARD' },
    { key: 'modern', label: 'MODERN' },
    { key: 'pioneer', label: 'PIONEER' },
    { key: 'pauper', label: 'PAUPER' },
    { key: 'duel', label: 'DUEL - CMD' },
    { key: 'commander', label: 'COMMANDER' },
];

export interface CardDetailBlocksProps {
    details: any;
    loading: boolean;
    error: string | null;
    onRetry?: () => void;
    onClose: () => void;
    activePrintingId: string | null | undefined;
    selectedFinish: 'nonfoil' | 'foil' | 'etched';
    selectedLanguage?: string;
    activeGroup: any;
    activeVersion: any;
    versionGroups: any[];
    currentImage: string;
    allImages?: string[];
    hasMultipleFaces: boolean;
    onFlipFace: () => void;
    onSelectVersion: (printingId: string, finish?: 'nonfoil' | 'foil' | 'etched') => void;
    onSelectLanguage?: (language: string) => void;
    onAddToCart: (quantity: number) => void;
    isAdding: boolean;
    addedSuccess: boolean;
    isArchive?: boolean;
    isDetailsLoaded?: boolean;
    showDesktopClose?: boolean;
    hasMobileHeader?: boolean;
}

const VersionMiniature: React.FC<{ imageUrl?: string; fallbackImageUrl?: string; setCode?: string; alt: string }> = ({
    imageUrl,
    fallbackImageUrl,
    setCode,
    alt,
}) => {
    const [useFallback, setUseFallback] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        setUseFallback(false);
        setImgFailed(false);
    }, [imageUrl, fallbackImageUrl]);

    const activeSrc = useFallback && fallbackImageUrl ? fallbackImageUrl : imageUrl;

    if (!activeSrc || imgFailed) {
        return (
            <div className="w-9 h-12 rounded-md bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-white/15 flex items-center justify-center text-[10px] font-black uppercase text-slate-600 dark:text-neutral-300 shrink-0">
                {(setCode || '??').toUpperCase()}
            </div>
        );
    }

    return (
        <img
            src={activeSrc}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => {
                if (!useFallback && fallbackImageUrl && fallbackImageUrl !== activeSrc) {
                    setUseFallback(true);
                } else {
                    setImgFailed(true);
                }
            }}
            className="w-9 h-12 rounded-md object-cover border border-neutral-200 dark:border-white/15 bg-neutral-100 dark:bg-neutral-900 shrink-0 shadow-sm"
        />
    );
};

export const CardDetailBlocks: React.FC<CardDetailBlocksProps> = ({
    details,
    loading,
    error,
    onRetry,
    onClose,
    activePrintingId,
    selectedFinish,
    selectedLanguage,
    activeGroup,
    activeVersion,
    versionGroups,
    currentImage,
    allImages = [],
    hasMultipleFaces,
    onFlipFace,
    onSelectVersion,
    onSelectLanguage,
    onAddToCart,
    isAdding,
    addedSuccess,
    isArchive = false,
    isDetailsLoaded = true,
    showDesktopClose = true,
    hasMobileHeader = false,
}) => {
    const [quantity, setQuantity] = useState<number>(1);
    const [carouselIdx, setCarouselIdx] = useState<number>(0);

    // Reset quantity when user switches card, printing, finish, or language
    useEffect(() => {
        setQuantity(1);
    }, [activePrintingId, selectedFinish, selectedLanguage, details?.card_id]);

    useEffect(() => {
        setCarouselIdx(0);
    }, [currentImage, details?.printing_id]);

    const normalizedGame = useMemo(() => normalizeGameCode(details?.game), [details?.game]);
    const tcgConfig = useMemo(() => getTcgConfig(details?.game), [details?.game]);

    const availableLanguages = useMemo(() => {
        if (Array.isArray(activeGroup?.languages) && activeGroup.languages.length > 0) {
            return activeGroup.languages.map((l: string) => normalizeLanguageCode(l));
        }
        const single = activeVersion?.language || details?.language;
        return [normalizeLanguageCode(single || 'EN')];
    }, [activeGroup?.languages, activeVersion?.language, details?.language]);

    const activeLangCode = useMemo(() => {
        return normalizeLanguageCode(selectedLanguage || activeVersion?.language || details?.language || availableLanguages[0]);
    }, [selectedLanguage, activeVersion?.language, details?.language, availableLanguages]);

    const displayImage = useMemo(() => {
        if (hasMultipleFaces) {
            return currentImage || activeVersion?.image_url || '';
        }
        if (allImages.length > 1) {
            return allImages[carouselIdx] || currentImage;
        }
        return activeVersion?.image_url || currentImage;
    }, [hasMultipleFaces, allImages, carouselIdx, activeVersion?.image_url, currentImage]);

    const fallbackDisplayImage = activeVersion?.fallback_image_url || details?.fallback_image_url;

    const currentStock = Number(activeVersion?.stock ?? details?.stock ?? 0);
    const maxQty = currentStock > 0 ? currentStock : 99;
    const effectivePrice = Number(activeVersion?.price ?? details?.price ?? 0);
    const originalPrice = Number(activeVersion?.original_price ?? details?.original_price ?? effectivePrice);
    const discountPct = Number(activeVersion?.discount_percentage ?? details?.discount_percentage ?? 0);

    const activeEditionName = activeVersion?.set_name || details?.set || '';
    const activeSetCode = (activeVersion?.set_code || details?.set_code || '').toUpperCase();
    const activeCollectorNum = activeVersion?.collector_number || details?.collector_number || '';

    const isFoilVisual = selectedFinish === 'foil' || selectedFinish === 'etched';

    // Legality formats to display: MTG has strictly the 6 required formats
    const legalityItems = useMemo(() => {
        if (normalizedGame === 'MTG') {
            return MTG_LEGALITY_FORMATS;
        }
        if (tcgConfig?.formats && tcgConfig.formats.length > 0) {
            return tcgConfig.formats.map((f) => ({
                key: f,
                label: f.replace(/_/g, ' ').toUpperCase(),
            }));
        }
        return [];
    }, [normalizedGame, tcgConfig]);

    const handleQtyChange = (next: number) => {
        if (isNaN(next) || next < 1) {
            setQuantity(1);
            return;
        }
        setQuantity(Math.min(maxQty, Math.floor(next)));
    };

    if (details?.is_accessory) {
        return (
            <div className="flex flex-col md:flex-row w-full h-full relative bg-white dark:bg-[#090b10] text-slate-900 dark:text-white">
                {showDesktopClose && (
                    <button
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="absolute top-4 right-5 z-50 w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/25 border border-red-300 dark:border-red-500/60 text-red-600 dark:text-red-400 dark:hover:text-red-300 hidden md:flex items-center justify-center transition-all"
                    >
                        <X size={16} />
                    </button>
                )}

                <div className="w-full md:w-[380px] bg-slate-50 dark:bg-[#0c0e13] flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-neutral-200 dark:border-white/10 shrink-0 min-h-[280px]">
                    <CardImage
                        src={displayImage}
                        alt={details?.name || 'Accesorio'}
                        size="normal"
                        objectFit="contain"
                        fallbackIconSize={60}
                        className="max-w-[280px] max-h-[280px] object-contain relative z-10 drop-shadow-xl dark:drop-shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
                    />
                </div>

                <div className="flex-1 bg-white dark:bg-[#090b10] p-6 md:p-8 flex flex-col justify-between gap-5 overflow-y-auto custom-scrollbar">
                    <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-geeko-cyan">
                            {details.set || 'Accesorio'}
                        </span>
                        <h2 className="text-2xl md:text-3xl font-black italic tracking-tight text-slate-900 dark:text-white leading-tight capitalize">
                            {details.name}
                        </h2>
                    </div>

                    {details.oracle_text && (
                        <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed bg-slate-50 dark:bg-white/[0.03] border border-neutral-200 dark:border-white/10 rounded-xl p-4">
                            {details.oracle_text}
                        </p>
                    )}

                    <div className="p-4 rounded-2xl bg-teal-50/90 dark:bg-[#072e30] border border-teal-200 dark:border-teal-400/25 flex items-center justify-between gap-4 flex-wrap">
                        <div>
                            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                                {effectivePrice > 0 ? `${effectivePrice.toFixed(2)} $` : 'S/P'}
                            </div>
                            <div className="text-xs font-black text-emerald-700 dark:text-emerald-400 mt-1">
                                DISP: {details.total_stock ?? 0}
                            </div>
                        </div>
                        {!isArchive && (
                            <div className="flex items-center gap-3">
                                <input
                                    type="number"
                                    min={1}
                                    max={Math.max(1, Number(details.total_stock || 99))}
                                    value={quantity}
                                    onChange={(e) => handleQtyChange(Number(e.target.value))}
                                    aria-label="Cantidad"
                                    className="w-16 h-11 rounded-xl bg-white border border-neutral-300 dark:border-transparent text-black font-black text-center text-base outline-none"
                                />
                                <button
                                    onClick={() => onAddToCart(quantity)}
                                    disabled={isAdding}
                                    data-testid="add-to-cart-button"
                                    className="px-5 h-11 rounded-xl bg-geeko-cyan text-white dark:text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:brightness-110 transition-all disabled:opacity-50"
                                >
                                    {isAdding ? <Loader2 size={16} className="animate-spin" /> : addedSuccess ? '¡Añadido! ✓' : <ShoppingCart size={16} />}
                                    {!isAdding && !addedSuccess && 'Agregar'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center w-full h-full min-h-[360px] text-center p-8 space-y-4 bg-white dark:bg-[#090c11] text-slate-900 dark:text-white">
                <h3 className="text-xl font-black text-red-600 dark:text-red-500 uppercase tracking-widest">Error al cargar carta</h3>
                <p className="text-sm text-slate-600 dark:text-neutral-400 max-w-xs">{error}</p>
                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="px-6 py-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-white/10 dark:hover:bg-white/20 rounded-full text-slate-900 dark:text-white font-bold text-xs uppercase tracking-widest transition-all"
                    >
                        Reintentar
                    </button>
                )}
            </div>
        );
    }

    if (loading && !details) {
        return (
            <div className="flex flex-col items-center justify-center w-full h-full min-h-[420px] space-y-4">
                <Loader2 size={36} className="text-geeko-cyan animate-spin" />
                <p className="text-sm font-black text-geeko-cyan uppercase tracking-widest animate-pulse">
                    Cargando Información...
                </p>
            </div>
        );
    }

    if (!details) return null;

    return (
        <div className="w-full h-auto shrink-0 md:shrink md:h-full grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-neutral-200 dark:md:divide-white/5 relative bg-white dark:bg-[#090c11] text-slate-900 dark:text-white">
            {/* Top-Right Close Button (matching mockup red outline X on desktop) */}
            {showDesktopClose && (
                <button
                    onClick={onClose}
                    aria-label="Cerrar"
                    className="absolute top-3.5 right-3.5 z-50 w-8 h-8 rounded-lg bg-white/90 hover:bg-red-50 dark:bg-black/70 dark:hover:bg-red-500/20 border border-red-300 dark:border-red-500/60 text-red-600 dark:text-red-400 dark:hover:text-red-300 hidden md:flex items-center justify-center transition-all shadow-lg backdrop-blur-md"
                >
                    <X size={15} strokeWidth={2.5} />
                </button>
            )}

            {/* ════════════════════════════════════════════════════════════════
                BLOQUE 1 (IZQUIERDA DESKTOP / ARRIBA MOBILE): IMAGEN DE LA CARTA
               ════════════════════════════════════════════════════════════════ */}
            <div className="flex flex-col items-center justify-center px-4 pt-3 pb-2 md:p-5 bg-slate-50 dark:bg-[#0a0d13] relative min-w-0">
                {loading && !displayImage ? (
                    <div className="w-full max-w-[290px] sm:max-w-[310px] md:max-w-[295px] aspect-[5/7] rounded-2xl bg-neutral-200/70 dark:bg-white/5 border border-neutral-200 dark:border-white/10 animate-pulse flex flex-col items-center justify-center gap-2">
                        <Loader2 size={28} className="text-geeko-cyan animate-spin" />
                        <span className="text-[10px] font-black text-geeko-cyan uppercase tracking-widest">Cargando...</span>
                    </div>
                ) : (
                    <div className="relative w-full max-w-[290px] sm:max-w-[310px] md:max-w-[295px] aspect-[5/7] flex items-center justify-center group/card">
                        <div className={`relative w-full h-full rounded-xl overflow-hidden border transition-all ${isFoilVisual ? 'border-purple-500/60 shadow-[0_0_35px_rgba(168,85,247,0.35)] holo-effect' : 'border-neutral-200 dark:border-white/15 shadow-xl dark:shadow-[0_20px_55px_rgba(0,0,0,0.9)]'}`}>
                            {isFoilVisual && (
                                <div className="absolute inset-0 z-20 foil-shimmer opacity-30 mix-blend-overlay pointer-events-none" />
                            )}
                            <CardImage
                                src={displayImage}
                                fallbackSrc={fallbackDisplayImage}
                                alt={details?.name || 'Card Image'}
                                size="normal"
                                objectFit="contain"
                                fallbackIconSize={72}
                                className="w-full h-full object-contain rounded-xl relative z-10 transition-transform duration-500 group-hover/card:scale-[1.02]"
                            />
                        </div>

                        {hasMultipleFaces && !loading && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onFlipFace();
                                }}
                                aria-label="Voltear carta"
                                title="Voltear carta (ver reverso)"
                                data-testid="flip-card-button"
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-3 bg-black/35 text-white/75 opacity-45 group-hover/card:opacity-85 group-hover/card:bg-black/65 group-hover/card:text-white hover:!opacity-100 hover:bg-geeko-cyan hover:text-black hover:border-geeko-cyan hover:scale-110 rounded-full border border-white/25 backdrop-blur-sm transition-all duration-200 z-30 shadow-xl"
                            >
                                <RotateCw size={22} />
                            </button>
                        )}

                        {!hasMultipleFaces && allImages.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setCarouselIdx((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
                                    }}
                                    className="absolute top-1/2 left-2 -translate-y-1/2 z-30 p-1.5 bg-black/70 hover:bg-geeko-cyan text-white hover:text-black rounded-full border border-white/15"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setCarouselIdx((prev) => (prev + 1) % allImages.length);
                                    }}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 z-30 p-1.5 bg-black/70 hover:bg-geeko-cyan text-white hover:text-black rounded-full border border-white/15"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* ════════════════════════════════════════════════════════════════
                BLOQUE 2 (CENTRO DESKTOP / MEDIO MOBILE): INFO, LEGALIDAD Y COMPRA
               ════════════════════════════════════════════════════════════════ */}
            <div className="flex flex-col justify-center px-4 py-3 md:p-5 bg-white dark:bg-[#090c11] gap-3.5 md:overflow-y-auto custom-scrollbar min-w-0">
                <div className="space-y-2">
                    {/* TCG Header (hidden on mobile when parent modal provides a sticky mobile TCG header) */}
                    <div className={`${hasMobileHeader ? 'hidden md:flex' : 'flex'} items-center gap-2`}>
                        <div className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-400/40 flex items-center justify-center overflow-hidden shrink-0">
                            <img
                                src={`/logos/tcg/${normalizedGame || 'MTG'}.png`}
                                alt={normalizedGame || 'TCG'}
                                className="w-3 h-3 object-contain"
                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                            />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-neutral-200">
                            {tcgConfig?.gameName || normalizedGame || 'MAGIC: THE GATHERING'}
                        </span>
                    </div>

                    {/* Card Name */}
                    <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-slate-900 dark:text-white leading-tight break-words">
                        {details.name?.replace(/\(preventa\)/gi, '').trim()}
                    </h2>

                    {/* Edition Name + Collector Number Code */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-neutral-300 leading-snug">
                        {activeEditionName && <span>{activeEditionName}</span>}
                        {(activeSetCode || activeCollectorNum) && (
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-geeko-cyan font-mono font-bold text-[10px] whitespace-nowrap">
                                {activeSetCode ? `${activeSetCode} ` : ''}{activeCollectorNum ? `#${activeCollectorNum}` : ''}
                            </span>
                        )}
                    </div>

                    {loading && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-geeko-cyan/15 border border-geeko-cyan/35 text-geeko-cyan animate-pulse">
                            <Loader2 size={12} className="animate-spin shrink-0" />
                            <span className="text-[10px] font-black uppercase tracking-wider">Cargando Información...</span>
                        </div>
                    )}

                    {/* Legality Formats */}
                    {legalityItems.length > 0 && (
                        <div className="pt-2 space-y-2">
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white">
                                Legalidad de Formato
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {legalityItems.map((fmt) => {
                                    const rawStatus = details?.legalities?.[fmt.key];
                                    const isLegal = rawStatus === 'legal' || rawStatus === 'restricted';
                                    return (
                                        <div
                                            key={fmt.key}
                                            data-testid={`legality-${fmt.key}`}
                                            data-legal={isLegal ? 'true' : 'false'}
                                            className={`px-2 py-1.5 rounded-lg border text-center text-[10px] font-bold uppercase tracking-wider transition-colors truncate ${
                                                isLegal
                                                    ? 'border-emerald-500/60 dark:border-emerald-500/80 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 dark:shadow-[0_0_10px_rgba(16,185,129,0.12)]'
                                                    : 'border-neutral-200 dark:border-white/15 text-neutral-400 dark:text-neutral-500 bg-neutral-50 dark:bg-transparent opacity-75 dark:opacity-60'
                                            }`}
                                            title={`${fmt.label}: ${isLegal ? 'Legal' : 'No legal'}`}
                                        >
                                            {fmt.label}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Purchase Card Box (Folder-style finish tabs + Language selector + Stock + Price + Quantity/Add) */}
                <div className="flex flex-col shadow-md dark:shadow-lg">
                    {(activeGroup?.normal || activeGroup?.foil || activeGroup?.etched) && (
                        <div className="inline-flex items-end bg-teal-100/80 dark:bg-[#041b1d] rounded-t-2xl border border-b-0 border-teal-200 dark:border-teal-400/20 w-fit overflow-hidden">
                            {activeGroup?.normal && (
                                <button
                                    type="button"
                                    data-testid="finish-tab-normal"
                                    onClick={() => onSelectVersion(activeGroup.normal.printing_id, 'nonfoil')}
                                    className={`px-3.5 py-2 transition-all flex items-center justify-center ${
                                        selectedFinish === 'nonfoil'
                                            ? 'bg-teal-50 dark:bg-[#072e30] rounded-tr-xl'
                                            : 'bg-teal-100/80 hover:bg-teal-100 dark:bg-[#041b1d] dark:hover:bg-[#062628]'
                                    }`}
                                >
                                    <span
                                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                            selectedFinish === 'nonfoil'
                                                ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-sm'
                                                : 'bg-white/80 text-slate-700 dark:bg-white/10 dark:text-neutral-300'
                                        }`}
                                    >
                                        NORMAL
                                    </span>
                                </button>
                            )}
                            {activeGroup?.foil && (
                                <button
                                    type="button"
                                    data-testid="finish-tab-foil"
                                    onClick={() => onSelectVersion(activeGroup.foil.printing_id, 'foil')}
                                    className={`px-3.5 py-2 transition-all flex items-center justify-center ${
                                        selectedFinish === 'foil'
                                            ? 'bg-teal-50 dark:bg-[#072e30] rounded-tl-xl rounded-tr-xl'
                                            : 'bg-teal-100/80 hover:bg-teal-100 dark:bg-[#041b1d] dark:hover:bg-[#062628]'
                                    }`}
                                >
                                    <span
                                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                            selectedFinish === 'foil'
                                                ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-sm'
                                                : 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200'
                                        }`}
                                    >
                                        FOIL
                                    </span>
                                </button>
                            )}
                            {activeGroup?.etched && (
                                <button
                                    type="button"
                                    data-testid="finish-tab-etched"
                                    onClick={() => onSelectVersion(activeGroup.etched.printing_id, 'etched')}
                                    className={`px-3.5 py-2 transition-all flex items-center justify-center ${
                                        selectedFinish === 'etched'
                                            ? 'bg-teal-50 dark:bg-[#072e30] rounded-tl-xl rounded-tr-xl'
                                            : 'bg-teal-100/80 hover:bg-teal-100 dark:bg-[#041b1d] dark:hover:bg-[#062628]'
                                    }`}
                                >
                                    <span
                                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                            selectedFinish === 'etched'
                                                ? 'bg-amber-500 text-black shadow-sm'
                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                                        }`}
                                    >
                                        ETCHED
                                    </span>
                                </button>
                            )}
                        </div>
                    )}

                    <div
                        className={`bg-teal-50 dark:bg-[#072e30] border border-teal-200 dark:border-teal-400/20 p-3.5 md:p-4 flex items-center justify-between gap-3 ${
                            activeGroup?.normal || activeGroup?.foil || activeGroup?.etched
                                ? 'rounded-b-2xl rounded-tr-2xl'
                                : 'rounded-2xl'
                        }`}
                    >
                        {/* Left Column: Languages -> Stock (DISP) -> Price (+ Discount) */}
                        <div className="flex flex-col items-start gap-2 min-w-0 flex-1">
                            {/* Language Selector Pills */}
                            <div
                                data-testid="language-selector"
                                className="flex flex-wrap gap-1.5 max-w-[215px]"
                            >
                                {availableLanguages.map((langCode: string) => {
                                    const isSelectedLang = normalizeLanguageCode(langCode) === activeLangCode;
                                    const badge = getLanguageBadgeLabel(langCode);
                                    return (
                                        <button
                                            key={langCode}
                                            type="button"
                                            data-testid={`lang-btn-${langCode.toLowerCase()}`}
                                            data-active={isSelectedLang ? 'true' : 'false'}
                                            onClick={() => onSelectLanguage?.(langCode)}
                                            className={`px-2.5 py-1 rounded-md border text-center text-[10px] font-black uppercase tracking-wider transition-all ${
                                                isSelectedLang
                                                    ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-400 text-white dark:text-black shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                                                    : 'bg-white/80 dark:bg-transparent border-emerald-500/60 dark:border-emerald-500/75 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/15'
                                            }`}
                                        >
                                            {badge}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Version Stock placed directly above Price */}
                            <span
                                data-testid="version-stock-label"
                                className={`text-sm font-black uppercase tracking-wider leading-none pt-0.5 ${
                                    currentStock > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-600 dark:text-orange-400'
                                }`}
                            >
                                {currentStock > 0 ? `DISP: ${currentStock}` : 'Por Encargo'}
                            </span>

                            {/* Price (+ Discount) */}
                            <div className="flex flex-col gap-1 min-w-0">
                                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight leading-none">
                                    {effectivePrice > 0 ? `${effectivePrice.toFixed(2)} $` : 'S/P'}
                                </div>
                                {discountPct > 0 && (
                                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                                        <span className="text-xs font-bold text-slate-500 dark:text-neutral-300 line-through">
                                            {originalPrice.toFixed(2)}$
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                                            {discountPct}% OFF
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Matching-size Quantity Input & Add-to-Cart Button */}
                        {!isArchive && (
                            <div className="flex flex-col items-end gap-2.5 shrink-0">
                                <div
                                    data-testid="quantity-control"
                                    className="w-28 h-10 flex items-center bg-white border border-neutral-300 dark:border-transparent rounded-xl overflow-hidden shadow-sm shrink-0"
                                >
                                    <button
                                        type="button"
                                        aria-label="Disminuir cantidad"
                                        onClick={() => handleQtyChange(quantity - 1)}
                                        disabled={quantity <= 1}
                                        className="w-8 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
                                    >
                                        <Minus size={12} strokeWidth={3} />
                                    </button>
                                    <input
                                        type="number"
                                        min={1}
                                        max={maxQty}
                                        value={quantity}
                                        onChange={(e) => handleQtyChange(Number(e.target.value))}
                                        aria-label="Cantidad"
                                        className="flex-1 min-w-0 h-full text-center text-black font-black text-sm outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    <button
                                        type="button"
                                        aria-label="Aumentar cantidad"
                                        onClick={() => handleQtyChange(quantity + 1)}
                                        disabled={quantity >= maxQty}
                                        className="w-8 h-full flex items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
                                    >
                                        <Plus size={12} strokeWidth={3} />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onAddToCart(quantity)}
                                    disabled={isAdding}
                                    data-testid="add-to-cart-button"
                                    className={`w-28 h-10 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 shadow-lg shrink-0 ${
                                        addedSuccess
                                            ? 'bg-emerald-500 dark:bg-emerald-400 text-white dark:text-black'
                                            : 'bg-geeko-cyan text-white dark:text-black hover:brightness-110'
                                    }`}
                                >
                                    {isAdding ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : addedSuccess ? (
                                        <span className="text-[11px]">¡Añadido! ✓</span>
                                    ) : (
                                        <>
                                            <Plus size={15} strokeWidth={3} />
                                            <ShoppingCart size={16} fill="currentColor" />
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ════════════════════════════════════════════════════════════════
                BLOQUE 3 (DERECHA DESKTOP / ABAJO MOBILE): EDICIONES DISPONIBLES
               ════════════════════════════════════════════════════════════════ */}
            <div className="flex flex-col bg-slate-50 dark:bg-[#080b10] px-4 pt-3 pb-5 md:p-5 md:pr-4 border-t border-neutral-200 dark:border-white/10 md:border-t-0 md:min-h-0 md:max-h-[470px] md:overflow-hidden min-w-0">
                <div className="pb-2.5 border-b border-neutral-200 dark:border-white/10 md:pr-10 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[10px] sm:text-[11px] font-black uppercase tracking-wide text-slate-900 dark:text-white leading-tight">
                            Ediciones disponibles en Geekorium
                        </h3>
                        <span
                            data-testid="versions-count-label"
                            className="text-[10px] font-bold text-slate-500 dark:text-neutral-400 uppercase whitespace-nowrap shrink-0"
                        >
                            {versionGroups.length} {versionGroups.length === 1 ? 'Versión' : 'Versiones'}
                        </span>
                    </div>
                    <div className="mt-1">
                        <span className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wide">
                            TOTAL DISP: {details.total_stock ?? 0}
                        </span>
                    </div>
                </div>

                <div
                    data-testid="versions-list-container"
                    className="md:flex-1 md:overflow-y-auto custom-scrollbar mt-2.5 space-y-2 md:pr-1"
                >
                    {loading || !isDetailsLoaded ? (
                        [...Array(3)].map((_, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 dark:border-white/5 bg-white dark:bg-white/[0.02] animate-pulse">
                                <div className="w-9 h-12 rounded bg-neutral-200 dark:bg-white/10 shrink-0" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-3/4 bg-neutral-200 dark:bg-white/10 rounded" />
                                    <div className="h-2.5 w-1/2 bg-neutral-100 dark:bg-white/5 rounded" />
                                </div>
                            </div>
                        ))
                    ) : versionGroups.length > 0 ? (
                        versionGroups.map((group: any) => {
                            const isGroupActive =
                                activePrintingId === group.base?.printing_id ||
                                activePrintingId === group.normal?.printing_id ||
                                activePrintingId === group.foil?.printing_id ||
                                activePrintingId === group.etched?.printing_id ||
                                (Array.isArray(group.variants) && group.variants.some((v: any) => v.printing_id === activePrintingId));
                            const setCode = (group.base?.set_code || '').toUpperCase();
                            const setCodeLower = getScryfallSetCode(group.base?.set_code);
                            const thumbUrl = (isGroupActive && activeVersion?.image_url) || group.base?.image_url || currentImage;

                            return (
                                <div
                                    key={`${group.base?.set_code}-${group.base?.collector_number}-${group.base?.printing_id}`}
                                    data-testid="edition-link"
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => {
                                        const preferred =
                                            selectedFinish === 'foil'
                                                ? group.foil || group.normal || group.etched
                                                : selectedFinish === 'etched'
                                                  ? group.etched || group.normal || group.foil
                                                  : group.normal || group.foil || group.etched;
                                        if (preferred?.printing_id) {
                                            const pFinish = (preferred.finish || (preferred.is_foil ? 'foil' : 'nonfoil')) as
                                                | 'nonfoil'
                                                | 'foil'
                                                | 'etched';
                                            onSelectVersion(preferred.printing_id, pFinish);
                                        }
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            const preferred = group.normal || group.foil || group.etched || group.base;
                                            if (preferred?.printing_id) {
                                                const pFinish = (preferred.finish || (preferred.is_foil ? 'foil' : 'nonfoil')) as
                                                    | 'nonfoil'
                                                    | 'foil'
                                                    | 'etched';
                                                onSelectVersion(preferred.printing_id, pFinish);
                                            }
                                        }
                                    }}
                                    className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                                        isGroupActive
                                            ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.12)]'
                                            : 'border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0d141d] hover:border-neutral-300 dark:hover:border-white/25 hover:bg-neutral-50 dark:hover:bg-[#121c29]'
                                    }`}
                                >
                                    {/* Left: Super miniatura + Edition Metadata */}
                                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                        <VersionMiniature
                                            imageUrl={thumbUrl}
                                            fallbackImageUrl={(isGroupActive && activeVersion?.fallback_image_url) || group.base?.fallback_image_url}
                                            setCode={setCode}
                                            alt={`${details.name} (${setCode})`}
                                        />

                                        <div className="flex-1 min-w-0 space-y-1">
                                            <div className={`text-xs font-bold leading-tight truncate ${isGroupActive ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-neutral-200'}`}>
                                                {group.base?.set_name || setCode}
                                            </div>
                                            <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-bold">
                                                {setCode && (
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/60 border border-neutral-200 dark:border-white/10 text-slate-700 dark:text-neutral-300">
                                                        {normalizedGame === 'MTG' && setCodeLower && (
                                                            <img
                                                                src={`https://svgs.scryfall.io/sets/${setCodeLower}.svg`}
                                                                alt=""
                                                                className="w-2.5 h-2.5 dark:invert opacity-80"
                                                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                                            />
                                                        )}
                                                        {setCode}
                                                    </span>
                                                )}
                                                {group.base?.collector_number && (
                                                    <span className="text-slate-500 dark:text-neutral-400 font-mono">
                                                        #{group.base.collector_number}
                                                    </span>
                                                )}
                                                <span className="text-emerald-700 dark:text-emerald-400 font-black">
                                                    DISP: {group.totalStock}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Normal & Foil separated vertically with finish stock & price */}
                                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                                        {group.normal && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSelectVersion(group.normal.printing_id, 'nonfoil');
                                                }}
                                                className={`flex flex-col items-end px-2 py-0.5 rounded-lg transition-colors ${
                                                    isGroupActive && selectedFinish === 'nonfoil'
                                                        ? 'bg-slate-200/80 dark:bg-white/15 ring-1 ring-slate-400/70 dark:ring-white/40'
                                                        : 'hover:bg-neutral-100 dark:hover:bg-white/10'
                                                }`}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                                                    NORMAL {group.foil ? `(${group.normal.stock || 0})` : ''}
                                                </span>
                                                <span className="text-xs font-black font-mono text-slate-900 dark:text-white leading-tight">
                                                    {Number(group.normal.price || 0).toFixed(2)} $
                                                </span>
                                            </button>
                                        )}
                                        {group.foil && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSelectVersion(group.foil.printing_id, 'foil');
                                                }}
                                                className={`flex flex-col items-end px-2 py-0.5 rounded-lg transition-colors ${
                                                    isGroupActive && selectedFinish === 'foil'
                                                        ? 'bg-purple-100 dark:bg-purple-500/25 ring-1 ring-purple-400/70 dark:ring-purple-400/60'
                                                        : 'hover:bg-purple-50 dark:hover:bg-purple-500/15'
                                                }`}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300">
                                                    FOIL {group.normal ? `(${group.foil.stock || 0})` : ''}
                                                </span>
                                                <span className="text-xs font-black font-mono text-slate-900 dark:text-white leading-tight">
                                                    {Number(group.foil.price || 0).toFixed(2)} $
                                                </span>
                                            </button>
                                        )}
                                        {group.etched && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSelectVersion(group.etched.printing_id, 'etched');
                                                }}
                                                className={`flex flex-col items-end px-2 py-0.5 rounded-lg transition-colors ${
                                                    isGroupActive && selectedFinish === 'etched'
                                                        ? 'bg-amber-100 dark:bg-amber-500/20 ring-1 ring-amber-400/70 dark:ring-amber-400/60'
                                                        : 'hover:bg-amber-50 dark:hover:bg-amber-500/10'
                                                }`}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                                                    ETCHED
                                                </span>
                                                <span className="text-xs font-black font-mono text-slate-900 dark:text-white leading-tight">
                                                    {Number(group.etched.price || 0).toFixed(2)} $
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-6 text-center text-xs text-slate-500 dark:text-neutral-400 font-bold">
                            Sin ediciones disponibles en stock
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
