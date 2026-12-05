import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Sparkles } from 'lucide-react';
import { SearchBar } from '../SearchBar/SearchBar';
import { UserMenu } from './UserMenu';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';

interface HeaderProps {
    onCartOpen: () => void;
    cartCount: number;
}

export const Header = ({ onCartOpen, cartCount }: HeaderProps) => {
    const { user: _user, openAuthModal } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [isSearchExpanded, setIsSearchExpanded] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();



    const tcgGames = [
        { name: 'Magic', code: 'MTG', icon: '/logos/tcg/MTG.png' },
        { name: 'Pokémon', code: 'PKM', icon: '/logos/tcg/PKM.png' },
        { name: 'Yu-Gi-Oh!', code: 'YGO', icon: '/logos/tcg/YGO.png' },
        { name: 'Riftbound', code: 'RFB', icon: '/logos/tcg/RFB.png' },
        { name: 'One Piece', code: 'OPC', icon: '/logos/tcg/OPC.png' },
        { name: 'Digimon', code: 'DGM', icon: '/logos/tcg/DGM.png' },
        { name: 'Gundam', code: 'GND', icon: '/logos/tcg/GND.png' },
        { name: 'Flesh and Blood', code: 'FAB', icon: '/logos/tcg/FAB.png' },
        { name: 'Otros', code: 'OTHERS', icon: '/logos/tcg/OTHERS.png' }
    ];

    useEffect(() => {
        const q = searchParams.get('q') || '';
        if (q !== query) setQuery(q);
    }, [searchParams]);

    const handleSearch = (val: string) => {
        setQuery(val);
        const newParams = new URLSearchParams(searchParams);
        if (val) newParams.set('q', val);
        else newParams.delete('q');
        setSearchParams(newParams);
    };

    const navigateToGame = (gameCode: string) => {
        if (location.pathname === '/rankings') {
            navigate(`/rankings?game=${gameCode}`);
        } else {
            const tab = ['MTG', 'GND', 'RFB', 'PKM', 'OPC', 'DGM', 'FAB'].includes(gameCode) ? 'marketplace' : 'catalog';
            navigate(`/?game=${gameCode}&tab=${tab}`);
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-neutral-200 dark:border-white/5 shadow-2xl">
            {/* Top Bar: Logo & Search & User */}
            <div className="max-w-[1600px] mx-auto px-3 sm:px-4 h-14 lg:h-[60px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
                <Link to="/" className="flex-shrink-0 group relative">
                    <img src="/branding/Logo.png?v=20261205" alt="Geekorium" className="hidden dark:block w-28 sm:w-40 object-contain group-hover:scale-105 transition-transform" />
                    <img src="/branding/Logo-Light.png?v=20261205" alt="Geekorium" className="block dark:hidden w-28 sm:w-40 object-contain group-hover:scale-105 transition-transform" />
                    <span className="hidden sm:inline-block absolute -top-1 -right-4 bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md rotate-12 shadow-lg">BETA</span>
                </Link>

                {/* Main Utility Nav - Collapses when search expands */}
                {!isSearchExpanded && (
                <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
                    {[
                        { name: 'Home', path: '/' },
                        { name: 'Artilugios', path: '/?tab=catalog' },
                        { name: 'Hechizos', path: '/?tab=marketplace&game=MTG&category=Singles' },
                        { name: 'Verificar Lista', path: '/verificar-lista', isNew: true },
                        { name: 'Buscamos', path: '/buscamos' },
                        { name: 'Misiones', path: '/tournaments' },
                        { name: 'Rankings', path: '/rankings' },
                        { name: 'Invócanos', path: '/help' }
                    ].map((item) => (
                        <Link 
                            key={item.name}
                            to={item.path}
                            className={`text-xs xl:text-sm font-bold transition-all relative group py-2 flex items-center gap-1.5 whitespace-nowrap ${
                                item.isNew
                                    ? 'text-black dark:text-white'
                                    : 'text-neutral-600 dark:text-text-low hover:text-black dark:hover:text-text-high'
                            }`}
                        >
                            {item.isNew && (
                                <Sparkles size={14} className="text-geeko-cyan animate-pulse shrink-0" />
                            )}
                            <span>{item.name}</span>
                            {item.isNew && (
                                <span className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md rotate-6 shadow-md animate-pulse uppercase tracking-wider leading-none -mt-2">
                                    NUEVO
                                </span>
                            )}
                            {((item.name === 'Home' && location.pathname === '/' && !searchParams.get('tab')) ||
                              (item.path === '/verificar-lista' && location.pathname === '/verificar-lista')) && (
                                <div className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-black dark:bg-white rounded-full" />
                            )}
                            <div className="absolute bottom-0 left-0 w-0 group-hover:w-full h-0.5 bg-black dark:bg-white transition-all duration-300 rounded-full" />
                        </Link>
                    ))}
                </nav>
                )}

                {/* Search & Cart & Auth */}
                <div className={`hidden lg:block transition-all duration-300 ${isSearchExpanded ? 'flex-1 max-w-2xl mx-auto' : 'flex-1 min-w-[180px] max-w-xs xl:max-w-sm'}`}>
                    <SearchBar
                        value={query}
                        onChange={handleSearch}
                        onSelect={(item) => handleSearch(item.name)}
                        onFocusChange={setIsSearchExpanded}
                        placeholder="Buscar cualquier carta o producto..."
                    />
                </div>

                <div className="flex items-center gap-2 sm:gap-4 md:gap-6 shrink-0">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button onClick={onCartOpen} data-testid="cart-button" className="hidden lg:flex relative p-2 text-neutral-600 dark:text-text-low hover:text-black dark:hover:text-text-high transition-all">
                            <ShoppingCart size={22} />
                            {cartCount > 0 && (
                                <div className="absolute -top-1 -right-1 bg-black dark:bg-white text-white dark:text-black text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                                    {cartCount}
                                </div>
                            )}
                        </button>
                        <div className="flex items-center">
                            {_user ? (
                                <UserMenu />
                            ) : (
                                <button 
                                    onClick={openAuthModal}
                                    className="px-3 sm:px-4 py-1.5 sm:py-2 bg-black dark:bg-white text-white dark:text-black font-black text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest rounded-xl hover:scale-105 transition-transform whitespace-nowrap"
                                >
                                    Iniciar Sesión
                                </button>
                            )}
                        </div>
                        <ThemeToggle />
                    </div>
                </div>
            </div>

            {/* Navigation Bar: 8 Categories Matrix -> REPLACED WITH CIRCULAR SELECTOR */}
            <nav className="hidden lg:block bg-neutral-100 dark:bg-black/40 border-t border-neutral-200 dark:border-white/5 py-2">
                <div className="max-w-[1600px] mx-auto px-4 flex justify-center items-center gap-8 xl:gap-14 h-20">
                    {tcgGames.map((game) => {
                        const isActive = searchParams.get('game') === game.code;
                        return (
                            <button 
                                key={game.code}
                                onClick={() => navigateToGame(game.code)}
                                className="group flex flex-col items-center gap-2 transition-all duration-300"
                            >
                                <div className={`w-11 h-11 xl:w-14 xl:h-14 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-black dark:bg-white shadow-[0_0_20px_rgba(0,0,0,0.2)] dark:shadow-[0_0_20px_rgba(255,255,255,0.4)]' : 'bg-white dark:bg-neutral-800/80 hover:bg-neutral-200 dark:hover:bg-neutral-700 shadow-sm dark:shadow-none backdrop-blur-sm'}`}>
                                    <img src={game.icon} alt={game.name} className={`w-6 h-6 xl:w-9 xl:h-9 object-contain transition-all ${isActive ? 'grayscale-0 scale-110' : 'grayscale group-hover:grayscale-0 group-hover:scale-110'}`} />
                                </div>
                                <span className={`text-[11px] xl:text-[14px] font-black italic uppercase tracking-tighter transition-all ${isActive ? 'text-black dark:text-text-high' : 'text-neutral-500 dark:text-text-low group-hover:text-black dark:group-hover:text-neutral-300'}`}>
                                    {game.code === 'MTG' ? 'MTG' : game.name}
                                </span>
                            </button>
                        );
                    })}

                    {/* Integrated Productos Category - REMOVED AS PER REQUEST */}

                </div>
            </nav>

            {/* Mobile Search - shown only on small screens */}
            <div className="lg:hidden p-4 border-t border-white/5">
                <SearchBar value={query} onChange={handleSearch} placeholder="Buscar..." />
            </div>
        </header>
    );
};
