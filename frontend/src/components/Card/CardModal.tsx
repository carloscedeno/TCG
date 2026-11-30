import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { fetchCardDetails, addToCart } from '../../utils/api';
import { getTcgConfig, normalizeGameCode } from '../../config/tcgRegistry';
import { normalizeLanguageCode, groupCardVersions, resolveActiveVersion, resolveReferenceCardImage, getTwoSidedFaces } from '../../utils/cardLanguage';
import { CardDetailBlocks } from './CardDetailBlocks';
import { useSeoMeta, buildCardProductSeo } from '../../hooks/useSeoMeta';



interface CardModalProps {
    isOpen: boolean;
    onClose: () => void;
    cardId: string | null;
    initialImage?: string;
    initialData?: any;
    onAddToCartSuccess?: () => void;
    onRequireAuth?: () => void;
    isArchive?: boolean;
}


interface CardFace {
    image_url?: string;
    image_uris?: {
        small?: string;
        normal?: string;
        large?: string;
        png?: string;
        border_crop?: string;
    };
    name: string;
    mana_cost?: string;
    type_line?: string;
    oracle_text?: string;
}

interface Version {
    printing_id: string;
    set_name: string;
    set_code: string;
    collector_number: string;
    rarity: string;
    price: number;
    image_url: string;
    stock?: number;
    finish?: string;
    is_foil?: boolean;
}

interface CardDetails {
    printing_id: string;
    card_id: string;
    name: string;
    mana_cost: string;
    type: string;
    oracle_text: string;
    flavor_text: string;
    artist: string;
    rarity: string;
    set: string;
    set_code: string;
    collector_number: string;
    image_url: string;
    price: number;
    finish?: string;
    is_foil?: boolean;
    valuation?: {
        store_price: number;
        market_price: number;
        market_url?: string;
        valuation_avg: number;
    };
    legalities: Record<string, string>;
    colors: string[];
    total_stock: number;
    card_faces?: CardFace[];
    all_versions?: Version[];
    is_accessory?: boolean;
    game?: string;
    external_id?: string;
    tcgplayer_id?: string;
    tcg_specific_attributes?: Record<string, any>;
}

export const CardModal: React.FC<CardModalProps> = ({ isOpen, onClose, cardId, initialImage, initialData, onAddToCartSuccess, isArchive }) => {
    const [details, setDetails] = useState<CardDetails | null>(initialData || null);
    const [loading, setLoading] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [addedSuccess, setAddedSuccess] = useState(false);
    const [currentFaceIndex, setCurrentFaceIndex] = useState(0);
    const [activePrintingId, setActivePrintingId] = useState<string | null>(null);
    const [selectedFinish, setSelectedFinish] = useState<'nonfoil' | 'foil' | 'etched'>('nonfoil');
    const [selectedLanguage, setSelectedLanguage] = useState<string>('EN');

    // ... useEffect ...

    useEffect(() => {
        if (isOpen && cardId) {
            if (initialData) {
                setDetails(initialData as CardDetails);
            } else {
                setDetails(null);
            }
            // Extract requested finish from ID suffix if present (e.g. uuid-foil)
            let initialFinish: 'nonfoil' | 'foil' | 'etched' = 'nonfoil';
            let basePrintingId = cardId;

            if (cardId.endsWith('-foil')) {
                initialFinish = 'foil';
                basePrintingId = cardId.replace('-foil', '');
            } else if (cardId.endsWith('-etched')) {
                initialFinish = 'etched';
                basePrintingId = cardId.replace('-etched', '');
            } else if (cardId.endsWith('-nonfoil')) {
                initialFinish = 'nonfoil';
                basePrintingId = cardId.replace('-nonfoil', '');
            }

            setSelectedFinish(initialFinish);
            setActivePrintingId(basePrintingId);
            loadCardDetails(basePrintingId, true, initialFinish); // skipAutoSwitch=true to preserve our extracted finish
            // Lock background scroll
            document.body.style.overflow = 'hidden';
        } else {
            setDetails(null);
            setActivePrintingId(null);
            // Unlock background scroll
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, cardId]);


    const [error, setError] = useState<string | null>(null);

    const loadCardDetails = async (id: string, skipAutoSwitch = false, forcedFinish?: 'nonfoil' | 'foil' | 'etched') => {
        console.log("CardModal: Start loading details for:", id);
        setLoading(true);
        setError(null);
        setCurrentFaceIndex(0);

        try {
            console.log("CardModal: Fetching details...");
            const data = await fetchCardDetails(id);
            console.log("CardModal: Data received:", data ? "yes" : "no");
            if (!data) throw new Error("No data found");

            // PRESERVE VERSIONS: If new data has no versions but old state had them for same oracle_id
            if ((!data.all_versions || data.all_versions.length <= 1) && details?.all_versions && details.all_versions.length > 1) {
                // If it's the same base card (oracle_id), keep the versions list
                const oldOracleId = details.card_id;
                const newOracleId = data.card_id || data.oracle_id;
                if (oldOracleId === newOracleId) {
                    data.all_versions = details.all_versions;
                }
            }

            // DEFAULT TO NORMAL: If we just loaded a specific version (like clicking from Versions list),
            // or if we didn't specify one (skipAutoSwitch = false), logic follows:

            if (!skipAutoSwitch) {
                const hasNonFoil = data.all_versions?.some((v: Version) =>
                    v.set_code === data.set_code &&
                    v.collector_number === data.collector_number &&
                    !v.is_foil
                );

                if (hasNonFoil) {
                    setSelectedFinish('nonfoil');
                } else if (data.finish === 'etched') {
                    setSelectedFinish('etched');
                } else if (data.is_foil || data.finish === 'foil') {
                    setSelectedFinish('foil');
                } else {
                    setSelectedFinish('nonfoil');
                }
            } else {
                // If skipAutoSwitch is true, we keep the forcedFinish we had or current state
                const currentReqFinish = forcedFinish || selectedFinish;

                // Ensure it's valid for this card or fallback safely
                const hasFinish = data.all_versions?.some((v: any) => (v.finish || (v.is_foil ? 'foil' : 'nonfoil')) === currentReqFinish);
                if (hasFinish) {
                    setSelectedFinish(currentReqFinish);
                } else {
                    // Safe fallback if the requested finish doesn't exist in the loaded card
                    if (data.is_foil || data.finish === 'foil') setSelectedFinish('foil');
                    else setSelectedFinish('nonfoil');
                }
            }

            // Aggressively filter all_versions to only include those with stock > 0
            if (data.all_versions) {
                data.all_versions = data.all_versions.filter((v: any) => (v.stock || 0) > 0);
            }

            setDetails(data);

            // PRESERVE SELECTED ID: Match requested id + finish even when synthetic suffixes (-foil/-nonfoil/-etched) differ
            const cleanTargetId = id.replace(/-(foil|nonfoil|etched)$/i, '');
            const targetFinish = (forcedFinish || selectedFinish || 'nonfoil').toLowerCase();
            const exactVer =
                data.all_versions?.find((v: any) =>
                    v.printing_id?.replace(/-(foil|nonfoil|etched)$/i, '') === cleanTargetId &&
                    (v.finish || (v.is_foil ? 'foil' : 'nonfoil')).toLowerCase() === targetFinish
                ) ||
                data.all_versions?.find((v: any) =>
                    v.printing_id?.replace(/-(foil|nonfoil|etched)$/i, '') === cleanTargetId
                );

            const pId = exactVer?.printing_id || data.printing_id || data.card_id || id;

            setActivePrintingId(pId);
            setSelectedLanguage(normalizeLanguageCode(exactVer?.language || data.language));
            console.log("CardModal: Details set with Printing ID:", pId);
        } catch (err: any) {
            console.error("CardModal: Failed to load details", err);
            setError(err.message || "Failed to load details");
        } finally {
            console.log("CardModal: Loading finished");
            setLoading(false);
        }
    };

    const handleSelectVersion = (id: string, finish?: 'nonfoil' | 'foil' | 'etched') => {
        const cleanId = id.replace(/-foil$/, '').replace(/-nonfoil$/, '').replace(/-etched$/, '');
        const matchingGroup = versionGroups.find((g: any) =>
            [g.normal, g.foil, g.etched, g.base, ...(g.variants || [])].some(
                (v: any) => v && (v.printing_id === id || v.printing_id?.replace(/-(foil|nonfoil|etched)$/, '') === cleanId)
            )
        );

        if (matchingGroup) {
            const targetFinish = finish || selectedFinish;
            const resolved = resolveActiveVersion(matchingGroup, targetFinish, selectedLanguage);
            setActivePrintingId(resolved?.printing_id || id);
            if (finish) {
                setSelectedFinish(finish);
            }
            if (resolved?.language) {
                setSelectedLanguage(normalizeLanguageCode(resolved.language));
            }
            setCurrentFaceIndex(0);
            return;
        }

        // Fallback reload only if target printing isn't in loaded versions
        setActivePrintingId(id);
        if (finish) setSelectedFinish(finish);
        loadCardDetails(id, true, finish);
    };

    const handleSelectLanguage = (language: string) => {
        const normLang = normalizeLanguageCode(language);
        setSelectedLanguage(normLang);
        if (!activeGroup) return;

        const variants: any[] = Array.isArray(activeGroup.variants) ? activeGroup.variants : [];
        const matchSameFinish = variants.find(
            (v) =>
                normalizeLanguageCode(v.language) === normLang &&
                ((v.finish || (v.is_foil ? 'foil' : 'nonfoil')).toLowerCase() === selectedFinish)
        );
        const matchAnyFinish = matchSameFinish || variants.find((v) => normalizeLanguageCode(v.language) === normLang);
        if (matchAnyFinish) {
            if (matchAnyFinish.printing_id) setActivePrintingId(matchAnyFinish.printing_id);
            const nextFinish = (matchAnyFinish.finish || (matchAnyFinish.is_foil ? 'foil' : 'nonfoil')).toLowerCase();
            if (nextFinish === 'foil' || nextFinish === 'etched' || nextFinish === 'nonfoil') {
                setSelectedFinish(nextFinish);
            }
        }
        setCurrentFaceIndex(0);
    };

    const handleAddToCart = async (quantity: number = 1) => {
        if (!activePrintingId) return;

        setIsAdding(true);
        try {
            // Use the real printing_id (strip any synthetic suffix before calling RPC)
            const baseId = activePrintingId.replace(/-foil$/, '').replace(/-nonfoil$/, '').replace(/-etched$/, '');
            const result = await addToCart(baseId, Math.max(1, quantity), selectedFinish, !!details?.is_accessory, activeVersion?.product_id);
            if (result && !result.success) {
                alert(result.message || result.error || 'No se pudo agregar al carrito');
                setIsAdding(false);
                return;
            }
            // Haptic feedback for mobile devices
            if (navigator.vibrate) navigator.vibrate(50);
            setAddedSuccess(true);
            setTimeout(() => setAddedSuccess(false), 1500);
            setTimeout(() => {
                onClose();
                if (onAddToCartSuccess) {
                    onAddToCartSuccess();
                }
            }, 500);
        } catch (err: any) {
            console.error("Cart error", err);
            alert(err.message || 'Error al agregar al carrito');
        } finally {
            setTimeout(() => setIsAdding(false), 800);
        }
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const versionGroups = useMemo(() => {
        return groupCardVersions(details?.all_versions || [], selectedLanguage);
    }, [details?.all_versions, selectedLanguage]);

    const activeGroup = useMemo<any>(() => {
        return versionGroups.find((g: any) =>
            g.normal?.printing_id === activePrintingId ||
            g.foil?.printing_id === activePrintingId ||
            g.etched?.printing_id === activePrintingId ||
            g.base?.printing_id === activePrintingId ||
            (Array.isArray(g.variants) && g.variants.some((v: any) => v.printing_id === activePrintingId))
        );
    }, [versionGroups, activePrintingId]);

    const activeVersion = useMemo(() => {
        return resolveActiveVersion(activeGroup, selectedFinish, selectedLanguage);
    }, [activeGroup, selectedFinish, selectedLanguage]);

    useEffect(() => {
        setCurrentFaceIndex(0);
    }, [activePrintingId]);

    // Detect DFC only when valid two-sided artwork exists (excludes split/adventure cards)
    const activeFaces = getTwoSidedFaces((activeVersion as any)?.card_faces || details?.card_faces);
    const hasMultipleFaces = !!activeFaces;
    const currentFace = activeFaces ? (activeFaces[currentFaceIndex] || activeFaces[0]) : details;
    const resolvedPreloadImage = useMemo(() => {
        const rawFallback = details?.image_url || initialImage || (initialData as any)?.image_url || '';
        if (details?.is_accessory || !rawFallback) return rawFallback;
        return resolveReferenceCardImage({
            productImage: rawFallback,
            printingImage: (details as any)?.printing_image_url,
            language: selectedLanguage || (details as any)?.language || (initialData as any)?.language,
            game: details?.game || (initialData as any)?.game,
            setCode: details?.set_code || (initialData as any)?.set_code || (initialData as any)?.set,
            collectorNumber: details?.collector_number || (initialData as any)?.collector_number,
        }).imageUrl || rawFallback;
    }, [details, initialImage, initialData, selectedLanguage]);
    const currentImage = activeFaces
        ? (currentFaceIndex === 0
            ? (activeVersion?.image_url || (currentFace as any)?.image_url || (currentFace as any)?.image_uris?.normal || (currentFace as any)?.image_uris?.large || (currentFace as any)?.image_uris?.png || resolvedPreloadImage)
            : ((currentFace as any)?.image_url || (currentFace as any)?.image_uris?.normal || (currentFace as any)?.image_uris?.large || (currentFace as any)?.image_uris?.png || resolvedPreloadImage))
        : (activeVersion?.image_url || resolvedPreloadImage);

    const modalSeoConfig = useMemo(() => {
        if (!isOpen || !details?.name) return null;
        const modalPrice = Number(activeVersion?.price ?? details.price ?? 0);
        const modalStock = Number(activeVersion?.stock ?? details.total_stock ?? 0);
        const modalId = activePrintingId
            ? `${activePrintingId}-${selectedFinish}`
            : (cardId || details.card_id);
        return buildCardProductSeo({
            id: modalId,
            name: details.name,
            setName: activeVersion?.set_name || details.set,
            setCode: activeVersion?.set_code || details.set_code,
            price: modalPrice,
            stock: modalStock,
            imageUrl: currentImage,
            finish: selectedFinish,
            game: details.game,
            rarity: details.rarity,
            isAccessory: details.is_accessory,
        });
    }, [isOpen, details, activeVersion, activePrintingId, selectedFinish, cardId, currentImage]);

    useSeoMeta(modalSeoConfig);

    const mobileGameCode = normalizeGameCode(details?.game || initialData?.game || 'MTG');
    const mobileGameName = getTcgConfig(mobileGameCode)?.gameName || mobileGameCode;

    if (!isOpen) return null;

    const modalNode = (
        <div
            className="fixed inset-0 w-full max-w-[100vw] z-[300] flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-md p-2.5 sm:p-4 md:p-6 animate-in fade-in duration-200 overflow-hidden"
            onClick={handleBackdropClick}
        >
            {/* Modal Content — 3 Equal-Size Compact Blocks (stacked vertically on mobile) */}
            <div
                data-testid="card-modal"
                role="dialog"
                aria-modal="true"
                className="w-full max-w-[calc(100vw-20px)] sm:max-w-[440px] md:max-w-6xl max-h-[94dvh] md:h-auto md:max-h-[90vh] rounded-[24px] md:rounded-[28px] border border-neutral-200 dark:border-white/15 shadow-2xl dark:shadow-[0_0_100px_rgba(0,0,0,0.85)] flex flex-col overflow-y-auto overflow-x-clip md:overflow-hidden relative bg-white dark:bg-[#090c11] text-slate-900 dark:text-white custom-scrollbar mx-auto"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
                {/* Sticky Header for mobile: TCG badge + red-outlined X matching mobile wireframe */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-[#090c11]/95 backdrop-blur-md sticky top-0 z-50 md:hidden shrink-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1 pr-3">
                        <div className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-400/40 flex items-center justify-center overflow-hidden shrink-0">
                            <img
                                src={`/logos/tcg/${mobileGameCode || 'MTG'}.png`}
                                alt={mobileGameCode || 'TCG'}
                                className="w-3.5 h-3.5 object-contain"
                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                            />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 dark:text-neutral-100 truncate">
                            {mobileGameName}
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 border border-red-300 dark:border-red-500/60 rounded-lg transition-all text-red-600 dark:text-red-400"
                        aria-label="Cerrar"
                    >
                        <X size={16} strokeWidth={2.5} />
                    </button>
                </div>

                <CardDetailBlocks
                    details={details}
                    loading={loading}
                    error={error}
                    onRetry={() => activePrintingId && loadCardDetails(activePrintingId)}
                    onClose={onClose}
                    activePrintingId={activePrintingId}
                    selectedFinish={selectedFinish}
                    selectedLanguage={selectedLanguage}
                    activeGroup={activeGroup}
                    activeVersion={activeVersion}
                    versionGroups={versionGroups}
                    currentImage={currentImage}
                    hasMultipleFaces={hasMultipleFaces}
                    onFlipFace={() => setCurrentFaceIndex(prev => (prev + 1) % 2)}
                    onSelectVersion={handleSelectVersion}
                    onSelectLanguage={handleSelectLanguage}
                    onAddToCart={handleAddToCart}
                    isAdding={isAdding}
                    addedSuccess={addedSuccess}
                    isArchive={isArchive}
                    isDetailsLoaded={!loading}
                    hasMobileHeader={true}
                />
            </div>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
