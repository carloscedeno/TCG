import React, { useState, useRef, useMemo } from 'react';
import {
  ListChecks,
  Upload,
  Search,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  Copy,
  Check,
  Sparkles,
  ShieldCheck,
  Link2,
  Trash2,
  AlertTriangle,
  Loader2,
  FileText,
} from 'lucide-react';
import { Header } from '../components/Navigation/Header';
import { Footer } from '../components/Navigation/Footer';
import { CartDrawer } from '../components/Navigation/CartDrawer';
import { CardImage } from '../components/Card/CardImage';
import { CardModal } from '../components/Card/CardModal';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSeoMeta } from '../hooks/useSeoMeta';
import {
  parseDecklistText,
  validateDecklistFile,
  type ParsedDeckItem,
  MAX_UNIQUE_CARDS,
} from '../utils/decklistParser';
import {
  checkDecklistAvailability,
  fetchMoxfieldDeckFromUrl,
  addToCart,
  type DecklistVariantMatch,
} from '../utils/api';
import { getLanguageBadgeLabel, resolveReferenceCardImage } from '../utils/cardLanguage';

const SAMPLE_MOXFIELD_LIST = `Commander
1 Atraxa, Praetors' Voice (2XM) 190

Mainboard
1 Sol Ring (CMM) 217 *F*
1 Arcane Signet
1 Counterspell (CMM) 81
4 Lightning Bolt
1 Swords to Plowshares
1 Rhystic Study`;

const GAME_OPTIONS = [
  { code: 'ALL', label: 'Todos los TCG' },
  { code: 'MTG', label: 'Magic (MTG)' },
  { code: 'PKM', label: 'Pokémon' },
  { code: 'YGO', label: 'Yu-Gi-Oh!' },
  { code: 'OPC', label: 'One Piece' },
  { code: 'DGM', label: 'Digimon' },
  { code: 'FAB', label: 'Flesh & Blood' },
  { code: 'RFB', label: 'Riftbound' },
  { code: 'GND', label: 'Gundam' },
];

interface CheckedCardResult {
  requested: ParsedDeckItem;
  variants: DecklistVariantMatch[];
  totalStock: number;
  selectedProductId: string | null;
  selectedQuantity: number;
}

export const DecklistCheckerPage: React.FC = () => {
  useSeoMeta({
    title: 'Verificador de Mazos y Listas (Moxfield) | Geekorium',
    description:
      'Pega tu lista de Moxfield, MTG Arena o sube tu archivo CSV/TXT para verificar qué cartas tenemos disponibles en stock sin importar la edición.',
    canonicalPath: '/verificar-lista',
  });

  const { cartCount, refreshCart } = useCart();
  const { openAuthModal } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [rawInput, setRawInput] = useState('');
  const [moxfieldUrl, setMoxfieldUrl] = useState('');
  const [selectedGame, setSelectedGame] = useState('ALL');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingMoxfield, setIsLoadingMoxfield] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isAddingBulk, setIsAddingBulk] = useState(false);
  const [addingCardKey, setAddingCardKey] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<Record<string, boolean>>({});
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [moxfieldNotice, setMoxfieldNotice] = useState<string | null>(null);
  const [copiedMissing, setCopiedMissing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'available' | 'missing'>('all');

  const [results, setResults] = useState<CheckedCardResult[] | null>(null);
  const [truncatedCount, setTruncatedCount] = useState(0);

  // Modal state for inspecting a card
  const [modalCardId, setModalCardId] = useState<string | null>(null);
  const [modalImage, setModalImage] = useState<string | undefined>(undefined);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const runAvailabilityCheck = async (textToCheck: string, gameOverride?: string) => {
    setErrorMsg(null);
    setBulkMessage(null);

    const parsed = parseDecklistText(textToCheck);
    if (parsed.items.length === 0) {
      setErrorMsg('No se detectaron cartas válidas en la lista. Ejemplo: "1 Sol Ring" o "4 Lightning Bolt".');
      return;
    }

    setTruncatedCount(parsed.truncatedCount);
    setIsChecking(true);

    try {
      const names = parsed.items.map((item) => item.name);
      const matches = await checkDecklistAvailability(names, gameOverride ?? selectedGame);

      const grouped = new Map<string, DecklistVariantMatch[]>();
      for (const row of matches) {
        const key = row.requested_name.toLowerCase().trim();
        const list = grouped.get(key) || [];
        list.push(row);
        grouped.set(key, list);
      }

      const combined: CheckedCardResult[] = parsed.items.map((req) => {
        const variants = grouped.get(req.key) || [];
        const totalStock = variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
        const defaultVariant = variants[0] || null;
        const defaultQty = defaultVariant
          ? Math.max(1, Math.min(req.quantity, Number(defaultVariant.stock || 1)))
          : req.quantity;

        return {
          requested: req,
          variants,
          totalStock,
          selectedProductId: defaultVariant ? defaultVariant.product_id : null,
          selectedQuantity: defaultQty,
        };
      });

      setResults(combined);
      setActiveFilter('all');
    } catch (err: any) {
      console.error('Error verificando lista:', err);
      setErrorMsg(err?.message || 'Error al consultar disponibilidad en inventario.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleFileRead = (file: File) => {
    setErrorMsg(null);
    setMoxfieldNotice(null);

    const validationError = validateDecklistFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    // 100% browser-side read; file is never uploaded to any server
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = typeof ev.target?.result === 'string' ? ev.target.result : '';
      setRawInput(content);
      runAvailabilityCheck(content);
    };
    reader.onerror = () => {
      setErrorMsg('No se pudo leer el archivo local en el navegador.');
    };
    reader.readAsText(file);
  };

  const handleMoxfieldImport = async () => {
    if (!moxfieldUrl.trim()) return;
    setErrorMsg(null);
    setMoxfieldNotice(null);
    setIsLoadingMoxfield(true);

    try {
      const res = await fetchMoxfieldDeckFromUrl(moxfieldUrl);
      if (res.success && Array.isArray(res.cards) && res.cards.length > 0) {
        const formatted = res.cards.map((c) => `${c.quantity} ${c.name}`).join('\n');
        setRawInput(formatted);
        setMoxfieldNotice(
          `Mazo "${res.deck_name || 'Moxfield'}" cargado (${res.cards.length} cartas únicas).`
        );
        await runAvailabilityCheck(formatted);
      } else {
        setMoxfieldNotice(
          res.message ||
            res.error ||
            'No se pudo leer el link directamente. En Moxfield usa Export → Copy for MTGO/Arena y pégalo abajo.'
        );
      }
    } catch {
      setMoxfieldNotice(
        'Moxfield protegió la consulta automática. En Moxfield haz clic en Export → Copy for MTGO/Arena y pega el texto abajo.'
      );
    } finally {
      setIsLoadingMoxfield(false);
    }
  };

  const handleSelectVariant = (cardKey: string, productId: string) => {
    setResults((prev) =>
      prev
        ? prev.map((item) => {
            if (item.requested.key !== cardKey) return item;
            const variant = item.variants.find((v) => v.product_id === productId);
            const maxStock = variant ? Number(variant.stock || 1) : 1;
            return {
              ...item,
              selectedProductId: productId,
              selectedQuantity: Math.max(1, Math.min(item.requested.quantity, maxStock)),
            };
          })
        : prev
    );
  };

  const handleQuantityChange = (cardKey: string, newQty: number) => {
    setResults((prev) =>
      prev
        ? prev.map((item) => {
            if (item.requested.key !== cardKey) return item;
            const variant = item.variants.find((v) => v.product_id === item.selectedProductId);
            const maxStock = variant ? Number(variant.stock || 1) : 1;
            const clamped = Math.max(1, Math.min(newQty, maxStock));
            return { ...item, selectedQuantity: clamped };
          })
        : prev
    );
  };

  const handleAddSingleToCart = async (entry: CheckedCardResult) => {
    const variant = entry.variants.find((v) => v.product_id === entry.selectedProductId);
    if (!variant) return;

    setAddingCardKey(entry.requested.key);
    try {
      const res = await addToCart(
        variant.printing_id,
        entry.selectedQuantity,
        variant.finish || 'nonfoil',
        false,
        variant.product_id
      );
      if (res?.success === false) {
        setErrorMsg(res.message || 'No se pudo agregar al carrito (revisa el stock).');
      } else {
        setAddedFeedback((prev) => ({ ...prev, [entry.requested.key]: true }));
        await refreshCart();
        setTimeout(() => {
          setAddedFeedback((prev) => ({ ...prev, [entry.requested.key]: false }));
        }, 2000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al agregar la carta al carrito.');
    } finally {
      setAddingCardKey(null);
    }
  };

  const availableItems = useMemo(
    () => (results || []).filter((r) => r.variants.length > 0),
    [results]
  );

  const missingItems = useMemo(
    () => (results || []).filter((r) => r.variants.length === 0),
    [results]
  );

  const stats = useMemo(() => {
    if (!results) return null;
    const totalUnique = results.length;
    const foundUnique = availableItems.length;
    const requestedCopies = results.reduce((s, r) => s + r.requested.quantity, 0);
    const coveredCopies = availableItems.reduce(
      (s, r) => s + Math.min(r.requested.quantity, r.totalStock),
      0
    );
    const estimatedTotal = availableItems.reduce((s, r) => {
      const variant = r.variants.find((v) => v.product_id === r.selectedProductId) || r.variants[0];
      return s + (variant ? Number(variant.price || 0) * r.selectedQuantity : 0);
    }, 0);
    const pct = totalUnique > 0 ? Math.round((foundUnique / totalUnique) * 100) : 0;

    return {
      totalUnique,
      foundUnique,
      missingUnique: totalUnique - foundUnique,
      requestedCopies,
      coveredCopies,
      estimatedTotal,
      pct,
    };
  }, [results, availableItems]);

  const handleAddAllAvailable = async () => {
    if (availableItems.length === 0) return;
    setIsAddingBulk(true);
    setBulkMessage(null);
    setErrorMsg(null);

    let addedCount = 0;
    for (const item of availableItems) {
      const variant = item.variants.find((v) => v.product_id === item.selectedProductId) || item.variants[0];
      if (!variant) continue;
      try {
        const res = await addToCart(
          variant.printing_id,
          item.selectedQuantity,
          variant.finish || 'nonfoil',
          false,
          variant.product_id
        );
        if (res?.success !== false) {
          addedCount++;
        }
      } catch {
        // continue with remaining cards
      }
    }

    await refreshCart();
    setIsAddingBulk(false);
    setBulkMessage(`Se agregaron ${addedCount} cartas disponibles al carrito.`);
    setIsCartOpen(true);
  };

  const handleCopyMissing = async () => {
    if (missingItems.length === 0) return;
    const text = missingItems
      .map((m) => `${m.requested.quantity} ${m.requested.name}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMissing(true);
      setTimeout(() => setCopiedMissing(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const visibleAvailable = activeFilter === 'missing' ? [] : availableItems;
  const visibleMissing = activeFilter === 'available' ? [] : missingItems;

  return (
    <div className="min-h-[100dvh] flex flex-col overflow-x-clip bg-neutral-50 dark:bg-geeko-black text-black dark:text-text-high font-sans relative selection:bg-black/20 dark:selection:bg-white/30">
      {/* Ambient Background Decoration (matching Home.tsx) */}
      <div className="fixed inset-0 z-0 bg-neutral-50 dark:bg-geeko-black overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-geeko-cyan/5 dark:bg-white/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-geeko-purple-vibrant/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <Header onCartOpen={() => setIsCartOpen(true)} cartCount={cartCount} />

        {/* Storefront Title Section */}
        <section className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 pt-8 pb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-geeko-cyan/10 border border-geeko-cyan/30 text-geeko-cyan text-[11px] font-black uppercase tracking-widest mb-3">
            <ListChecks size={14} />
            Multi-Search · Moxfield / Arena / CSV
          </div>
          <h1 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-black dark:text-white leading-none">
            Verificador de{' '}
            <span className="text-geeko-cyan">Listas & Mazos</span>
          </h1>
          <p className="text-neutral-600 dark:text-text-low text-sm md:text-base mt-3 max-w-2xl leading-relaxed">
            Pega tu lista en formato <strong className="text-black dark:text-white">Moxfield</strong>,{' '}
            <strong className="text-black dark:text-white">MTG Arena</strong> o{' '}
            <strong className="text-black dark:text-white">ManaBox</strong>, o abre un archivo{' '}
            <code className="text-geeko-cyan font-bold">.txt</code> /{' '}
            <code className="text-geeko-cyan font-bold">.csv</code>. Buscamos todas las cartas
            disponibles en nuestro inventario{' '}
            <strong className="text-black dark:text-white">
              sin importar la edición, idioma o acabado
            </strong>.
          </p>
        </section>

        <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-4 space-y-8 pb-24 lg:pb-12">
          {/* Input Panel */}
          <section className="glass-panel bg-white/95 dark:bg-[#18122B]/85 border border-neutral-200 dark:border-white/10 rounded-[28px] p-5 md:p-8 space-y-5 shadow-xl dark:shadow-2xl">
            {/* Game Filter Pills */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-white/10 pb-4">
              <span className="text-xs font-black uppercase tracking-widest text-neutral-500 dark:text-text-low">
                Juego a consultar:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                {GAME_OPTIONS.map((g) => (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => setSelectedGame(g.code)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                      selectedGame === g.code
                        ? 'bg-black dark:bg-geeko-cyan text-white dark:text-black shadow-md dark:shadow-[0_0_15px_rgba(0,209,255,0.35)]'
                        : 'bg-neutral-100 dark:bg-white/5 text-neutral-600 dark:text-text-low border border-neutral-200 dark:border-white/10 hover:bg-neutral-200 dark:hover:bg-white/10 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Moxfield Link Loader */}
            <div className="flex flex-col sm:flex-row gap-2.5 bg-neutral-100 dark:bg-black/30 border border-neutral-200 dark:border-white/10 rounded-2xl p-3">
              <div className="relative flex-1">
                <Link2
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500"
                />
                <input
                  type="url"
                  value={moxfieldUrl}
                  onChange={(e) => setMoxfieldUrl(e.target.value)}
                  placeholder="Opcional: pega un link público de Moxfield (ej. https://www.moxfield.com/decks/...)"
                  className="w-full pl-10 pr-3 py-2.5 bg-white dark:bg-white/5 border border-neutral-300 dark:border-white/10 rounded-xl text-xs md:text-sm text-black dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:border-geeko-cyan transition-colors"
                />
              </div>
              <button
                type="button"
                onClick={handleMoxfieldImport}
                disabled={isLoadingMoxfield || !moxfieldUrl.trim()}
                className="px-4 py-2.5 rounded-xl bg-geeko-purple-vibrant hover:opacity-90 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all whitespace-nowrap shadow-sm"
              >
                {isLoadingMoxfield ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
                Importar Link
              </button>
            </div>

            {moxfieldNotice && (
              <div className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/25 text-amber-800 dark:text-amber-200 text-xs rounded-2xl px-4 py-3">
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>{moxfieldNotice}</span>
              </div>
            )}

            {/* Split Input: Paste Text + Local In-Browser File Drop */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="decklist-textarea"
                    className="text-xs font-black uppercase tracking-widest text-neutral-700 dark:text-neutral-300"
                  >
                    Lista de Cartas (Moxfield / Arena / ManaBox)
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setRawInput(SAMPLE_MOXFIELD_LIST)}
                      className="text-[11px] font-bold text-geeko-cyan hover:underline flex items-center gap-1"
                    >
                      <Sparkles size={12} /> Cargar ejemplo
                    </button>
                    {rawInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setRawInput('');
                          setResults(null);
                          setErrorMsg(null);
                        }}
                        className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Limpiar
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  id="decklist-textarea"
                  rows={9}
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={`Pega tu lista aquí, por ejemplo:\n1 Sol Ring (CMM) 217 *F*\n4 Lightning Bolt\n1 Rhystic Study\n1 Counterspell`}
                  className="w-full rounded-2xl bg-white dark:bg-black/50 border border-neutral-300 dark:border-white/10 focus:border-geeko-cyan focus:outline-none p-4 text-xs md:text-sm font-mono text-black dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 leading-relaxed resize-y shadow-inner"
                />
              </div>

              {/* Zero-Upload Local File Dropzone */}
              <div className="flex flex-col justify-between gap-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) handleFileRead(dropped);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex-1 min-h-[170px] rounded-2xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center p-5 text-center gap-3 ${
                    isDragging
                      ? 'border-geeko-cyan bg-geeko-cyan/10'
                      : 'border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-black/30 hover:border-geeko-cyan hover:bg-geeko-cyan/5'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.csv,text/plain,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileRead(f);
                      e.target.value = '';
                    }}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-geeko-cyan/10 border border-geeko-cyan/25 flex items-center justify-center text-geeko-cyan">
                    <Upload size={22} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-black dark:text-white">
                      Leer archivo .CSV o .TXT
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                      Arrastra aquí o haz clic para seleccionar (máx. 512 KB · {MAX_UNIQUE_CARDS} cartas)
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                    <ShieldCheck size={12} />
                    100% local en tu navegador (no se guarda)
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => runAvailabilityCheck(rawInput)}
                  disabled={isChecking || !rawInput.trim()}
                  className="w-full py-3.5 rounded-2xl bg-geeko-cyan hover:opacity-90 disabled:opacity-40 text-black font-black text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg dark:shadow-[0_0_25px_rgba(0,209,255,0.3)] transition-all active:scale-[0.99]"
                >
                  {isChecking ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Verificando Inventario...
                    </>
                  ) : (
                    <>
                      <Search size={18} /> Verificar Disponibilidad
                    </>
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/10 border border-red-300 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs rounded-2xl px-4 py-3">
                <AlertTriangle size={16} className="shrink-0 text-red-500 dark:text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {truncatedCount > 0 && (
              <div className="flex items-center gap-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/25 text-amber-800 dark:text-amber-200 text-xs rounded-2xl px-4 py-3">
                <FileText size={16} className="shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Se alcanzó el límite de {MAX_UNIQUE_CARDS} cartas únicas por consulta. Se omitieron{' '}
                  {truncatedCount} entradas adicionales.
                </span>
              </div>
            )}
          </section>

          {/* Results Section */}
          {results && stats && (
            <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              {/* Summary Banner */}
              <div className="bg-white dark:bg-[#18122B]/90 border border-neutral-200 dark:border-white/10 rounded-[28px] p-5 md:p-7 space-y-4 shadow-lg dark:shadow-2xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-geeko-cyan">
                      Resultado de la Búsqueda
                    </p>
                    <h2 className="text-xl md:text-2xl font-black italic uppercase tracking-tight text-black dark:text-white mt-1">
                      {stats.foundUnique} de {stats.totalUnique} cartas en stock ({stats.pct}%)
                    </h2>
                    <p className="text-xs text-neutral-600 dark:text-text-low mt-1">
                      Copias cubiertas:{' '}
                      <strong className="text-black dark:text-white">{stats.coveredCopies}</strong> /{' '}
                      {stats.requestedCopies} · Total estimado selección:{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400 font-mono text-sm">
                        ${stats.estimatedTotal.toFixed(2)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {availableItems.length > 0 && (
                      <button
                        type="button"
                        onClick={handleAddAllAvailable}
                        disabled={isAddingBulk}
                        className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg dark:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
                      >
                        {isAddingBulk ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={16} />
                        )}
                        Agregar Disponibles ({availableItems.length})
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-geeko-cyan to-emerald-400 transition-all duration-500"
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>

                {bulkMessage && (
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-4 py-2.5">
                    {bulkMessage}
                  </div>
                )}

                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
                      activeFilter === 'all'
                        ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                        : 'bg-neutral-100 dark:bg-white/5 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white border border-neutral-200 dark:border-white/10'
                    }`}
                  >
                    Todas ({stats.totalUnique})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('available')}
                    className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                      activeFilter === 'available'
                        ? 'bg-emerald-500 text-black shadow-sm'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/20'
                    }`}
                  >
                    <CheckCircle2 size={13} /> En Stock ({stats.foundUnique})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('missing')}
                    className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                      activeFilter === 'missing'
                        ? 'bg-red-500 text-white shadow-sm'
                        : 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/25 hover:bg-red-500/20'
                    }`}
                  >
                    <XCircle size={13} /> Sin Stock ({stats.missingUnique})
                  </button>
                </div>
              </div>

              {/* Available Cards List */}
              {visibleAvailable.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 size={16} /> Disponibles en Geekorium ({visibleAvailable.length})
                  </h3>

                  <div className="grid grid-cols-1 gap-3">
                    {visibleAvailable.map((entry) => {
                      const activeVariant =
                        entry.variants.find((v) => v.product_id === entry.selectedProductId) ||
                        entry.variants[0];
                      const isFull = entry.totalStock >= entry.requested.quantity;
                      const isAddingThis = addingCardKey === entry.requested.key;
                      const isAdded = !!addedFeedback[entry.requested.key];

                      const { imageUrl: thumbSrc, fallbackImageUrl: thumbFallback } = activeVariant
                        ? resolveReferenceCardImage({
                            productImage: activeVariant.image_url,
                            setCode: activeVariant.set_code,
                            collectorNumber: activeVariant.collector_number || undefined,
                            language: activeVariant.language,
                            game: activeVariant.game,
                          })
                        : { imageUrl: '', fallbackImageUrl: undefined };

                      return (
                        <div
                          key={entry.requested.key}
                          className="bg-white dark:bg-[#23193b]/95 border border-neutral-200 dark:border-white/10 hover:border-geeko-cyan/50 dark:hover:border-geeko-cyan/40 rounded-2xl p-4 flex flex-col md:flex-row gap-4 shadow-sm dark:shadow-xl transition-all"
                        >
                          {/* Thumbnail */}
                          <button
                            type="button"
                            onClick={() => {
                              if (activeVariant?.printing_id) {
                                setModalCardId(activeVariant.printing_id);
                                setModalImage(thumbSrc || activeVariant.image_url);
                                setIsCardModalOpen(true);
                              }
                            }}
                            className="w-20 h-28 shrink-0 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-white/10 hover:scale-105 transition-transform self-start shadow-md"
                            title="Ver detalles de la carta"
                          >
                            <CardImage
                              src={thumbSrc}
                              fallbackSrc={thumbFallback}
                              alt={activeVariant?.card_name || entry.requested.name}
                              size="small"
                              className="w-full h-full"
                            />
                          </button>

                          {/* Details & Version Selector */}
                          <div className="flex-1 min-w-0 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h4 className="text-base md:text-lg font-extrabold italic text-black dark:text-white leading-tight">
                                  {activeVariant?.card_name || entry.requested.name}
                                </h4>
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                                  <span className="text-neutral-600 dark:text-text-low">
                                    Pediste:{' '}
                                    <strong className="text-black dark:text-white">
                                      {entry.requested.quantity}
                                    </strong>
                                  </span>
                                  <span className="text-neutral-400 dark:text-neutral-600">•</span>
                                  <span className="text-neutral-600 dark:text-text-low">
                                    Stock Total:{' '}
                                    <strong
                                      className={
                                        isFull
                                          ? 'text-emerald-600 dark:text-emerald-400'
                                          : 'text-amber-600 dark:text-amber-400'
                                      }
                                    >
                                      {entry.totalStock}
                                    </strong>
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                      isFull
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                    }`}
                                  >
                                    {isFull
                                      ? 'Completo'
                                      : `Parcial (${entry.totalStock}/${entry.requested.quantity})`}
                                  </span>
                                </div>
                              </div>

                              {activeVariant && (
                                <div className="text-right">
                                  <div className="text-lg font-mono font-black text-geeko-cyan">
                                    {Number(activeVariant.price).toFixed(2)} $
                                  </div>
                                  {activeVariant.discount_percentage > 0 && (
                                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 line-through">
                                      {Number(activeVariant.original_price).toFixed(2)}$
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Available Printings Pills */}
                            <div className="flex flex-wrap gap-1.5">
                              {entry.variants.map((v) => {
                                const isSelected = v.product_id === activeVariant?.product_id;
                                const isFoil = v.finish === 'foil' || v.finish === 'etched';
                                return (
                                  <button
                                    key={v.product_id}
                                    type="button"
                                    onClick={() => handleSelectVariant(entry.requested.key, v.product_id)}
                                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                                      isSelected
                                        ? 'bg-geeko-cyan/15 border-geeko-cyan text-black dark:text-white shadow-sm dark:shadow-[0_0_12px_rgba(0,209,255,0.2)]'
                                        : 'bg-neutral-100 dark:bg-black/40 border-neutral-200 dark:border-white/10 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-white/30'
                                    }`}
                                  >
                                    <span className="uppercase font-black text-geeko-cyan">
                                      {v.set_code || 'SET'}
                                      {v.collector_number ? ` #${v.collector_number}` : ''}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-black dark:text-white text-[9px] font-black">
                                      {getLanguageBadgeLabel(v.language)}
                                    </span>
                                    {isFoil && (
                                      <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white text-[9px] font-black uppercase">
                                        {v.finish === 'etched' ? 'Etched' : '✨ Foil'}
                                      </span>
                                    )}
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                      ({v.condition || 'NM'})
                                    </span>
                                    <span className="text-emerald-700 dark:text-emerald-300 font-black font-mono">
                                      ${Number(v.price).toFixed(2)}
                                    </span>
                                    <span className="text-neutral-500">· Stock: {v.stock}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Qty + Add Action */}
                          {activeVariant && (
                            <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 md:border-l border-neutral-200 dark:border-white/10 pt-3 md:pt-0 md:pl-4">
                              <div className="flex items-center gap-1.5 bg-neutral-100 dark:bg-black/40 border border-neutral-200 dark:border-white/10 rounded-xl px-2 py-1 text-black dark:text-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuantityChange(entry.requested.key, entry.selectedQuantity - 1)
                                  }
                                  className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 font-black text-xs"
                                >
                                  -
                                </button>
                                <span className="w-6 text-center text-xs font-black">
                                  {entry.selectedQuantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuantityChange(entry.requested.key, entry.selectedQuantity + 1)
                                  }
                                  className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 font-black text-xs"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAddSingleToCart(entry)}
                                disabled={isAddingThis}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm ${
                                  isAdded
                                    ? 'bg-emerald-500 text-black'
                                    : 'bg-geeko-cyan text-black hover:scale-105'
                                }`}
                              >
                                {isAddingThis ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : isAdded ? (
                                  <>
                                    <Check size={14} /> Agregado
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart size={14} /> Añadir
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Missing / Out of Stock List */}
              {visibleMissing.length > 0 && (
                <div className="bg-red-50/80 dark:bg-red-500/[0.04] border border-red-200 dark:border-red-500/20 rounded-3xl p-5 md:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-black uppercase tracking-widest text-red-600 dark:text-red-400 flex items-center gap-2">
                      <XCircle size={16} /> No Disponibles / Agotadas ({visibleMissing.length})
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyMissing}
                      className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-white/5 hover:bg-neutral-100 dark:hover:bg-white/10 border border-neutral-300 dark:border-white/10 text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      {copiedMissing ? (
                        <>
                          <Check size={14} className="text-emerald-600 dark:text-emerald-400" /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copiar faltantes
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {visibleMissing.map((m) => (
                      <div
                        key={m.requested.key}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-red-100 dark:border-white/5 text-xs shadow-xs"
                      >
                        <span className="font-bold text-neutral-800 dark:text-neutral-200 truncate">
                          {m.requested.quantity}x {m.requested.name}
                        </span>
                        <span className="text-[10px] font-black uppercase text-red-600 dark:text-red-400 shrink-0">
                          Sin stock
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>

        <Footer />
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <CardModal
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        cardId={modalCardId}
        initialImage={modalImage}
        onAddToCartSuccess={refreshCart}
        onRequireAuth={openAuthModal}
      />
    </div>
  );
};

export default DecklistCheckerPage;
