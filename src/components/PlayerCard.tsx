import React, { useState, useEffect } from 'react';
import { Player } from '../types';
import { Shield, Zap, Sparkles, Loader2 } from 'lucide-react';
import { getOptimizedImageUrl, searchPlayerImageOnline } from '../utils/imageSearch';

interface PlayerCardProps {
  player: Player;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStats?: boolean;
  className?: string;
  isWinning?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  size = 'lg',
  showStats = true,
  className = '',
  isWinning = false,
}) => {
  const [currentImgSrc, setCurrentImgSrc] = useState<string | undefined>(() =>
    getOptimizedImageUrl(player.image)
  );
  const [imgError, setImgError] = useState(false);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);

  // Sync state when player changes
  useEffect(() => {
    setImgError(false);
    const optimized = getOptimizedImageUrl(player.image);
    setCurrentImgSrc(optimized);

    // If online, check or search for player image proactively
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      searchPlayerImageOnline(player).then((onlineImg) => {
        if (onlineImg) {
          setCurrentImgSrc(onlineImg);
          setImgError(false);
        }
      });
    }
  }, [player.id, player.name, player.image]);

  // Handle image load error: if online, search and fetch live image
  const handleImageError = async () => {
    if (imgError) return;

    if (typeof navigator !== 'undefined' && navigator.onLine && !isSearchingOnline) {
      setIsSearchingOnline(true);
      try {
        const onlineImg = await searchPlayerImageOnline(player);
        if (onlineImg && onlineImg !== currentImgSrc) {
          setCurrentImgSrc(onlineImg);
          setImgError(false);
          setIsSearchingOnline(false);
          return;
        }
      } catch (e) {
        // Handled below
      }
      setIsSearchingOnline(false);
    }

    setImgError(true);
  };

  // Fallback player portrait generator
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    player.name
  )}&background=1e293b&color=f59e0b&size=256&bold=true`;

  const getCardTheme = () => {
    switch (player.cardType) {
      case 'special':
        return {
          bg: 'from-amber-400 via-amber-600 to-yellow-900',
          border: 'border-amber-300',
          accent: 'text-amber-200',
          badge: 'bg-gradient-to-r from-amber-500 to-yellow-600',
          glow: 'shadow-[0_0_35px_rgba(245,158,11,0.45)]',
        };
      case 'toty':
        return {
          bg: 'from-cyan-400 via-blue-700 to-slate-950',
          border: 'border-cyan-300',
          accent: 'text-cyan-200',
          badge: 'bg-gradient-to-r from-cyan-500 to-blue-600',
          glow: 'shadow-[0_0_35px_rgba(6,182,212,0.45)]',
        };
      case 'icon':
        return {
          bg: 'from-yellow-100 via-stone-300 to-amber-700',
          border: 'border-yellow-200',
          accent: 'text-yellow-100',
          badge: 'bg-gradient-to-r from-yellow-600 to-amber-800',
          glow: 'shadow-[0_0_35px_rgba(251,191,36,0.45)]',
        };
      case 'mystery':
        return {
          bg: 'from-purple-500 via-indigo-700 to-slate-950',
          border: 'border-purple-300',
          accent: 'text-purple-200',
          badge: 'bg-gradient-to-r from-purple-600 to-indigo-700',
          glow: 'shadow-[0_0_35px_rgba(168,85,247,0.45)]',
        };
      default:
        return {
          bg: 'from-amber-200 via-yellow-600 to-amber-950',
          border: 'border-amber-400/80',
          accent: 'text-amber-200',
          badge: 'bg-amber-600',
          glow: 'shadow-[0_0_25px_rgba(217,119,6,0.35)]',
        };
    }
  };

  const theme = getCardTheme();

  // Size configurations
  const sizeClasses = {
    sm: 'w-36 h-52 text-xs',
    md: 'w-48 h-68 text-sm',
    lg: 'w-72 h-[410px] text-base',
    xl: 'w-80 h-[460px] text-lg',
  };

  return (
    <div
      className={`relative select-none transition-all duration-300 transform hover:-translate-y-2 ${
        sizeClasses[size]
      } ${theme.glow} ${isWinning ? 'ring-4 ring-emerald-400 animate-pulse' : ''} ${className}`}
    >
      {/* Outer Card Shield Structure */}
      <div
        className={`w-full h-full rounded-[22px] p-[3px] bg-gradient-to-b ${theme.bg} border-2 ${theme.border} overflow-hidden shadow-2xl relative flex flex-col`}
        style={{
          clipPath:
            'polygon(10% 0%, 90% 0%, 100% 7%, 100% 93%, 90% 100%, 10% 100%, 0% 93%, 0% 7%)',
        }}
      >
        {/* Holographic metallic shine overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/15 via-transparent to-black/40 pointer-events-none z-10" />

        {/* Card Header & Player Info */}
        <div className="relative z-20 flex justify-between items-start px-3 pt-2">
          <div className="flex flex-col items-center">
            <span className="text-3xl sm:text-4xl font-black tracking-tighter text-slate-900 drop-shadow-[0_2px_4px_rgba(255,255,255,0.7)] font-sans">
              {player.rating}
            </span>
            <span className="text-xs sm:text-sm font-extrabold uppercase bg-slate-950/85 text-amber-300 px-2 py-0.5 rounded-md border border-amber-400/40 tracking-wider">
              {player.position}
            </span>
            <span className="text-lg mt-1" title={player.nation}>
              {player.nationFlag}
            </span>
            {player.clubLogo && (
              <img
                src={player.clubLogo}
                alt={player.club}
                className="w-5 h-5 object-contain mt-1 drop-shadow"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}
          </div>

          {/* Special Card Icon */}
          <div className="flex flex-col items-end">
            {player.cardType === 'mystery' ? (
              <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-purple-900/90 text-purple-200 px-2 py-1 rounded-full border border-purple-400/50 shadow">
                <Sparkles className="w-3 h-3 text-purple-300 animate-spin" /> لاعب غامض
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-slate-950/80 text-amber-300 px-2 py-0.5 rounded-full border border-amber-400/50">
                <Zap className="w-3 h-3 text-amber-400 fill-amber-400" /> FC 25
              </span>
            )}
          </div>
        </div>

        {/* Player Image Canvas */}
        <div className="relative flex-1 flex items-center justify-center -mt-6 z-0 overflow-hidden">
          {isSearchingOnline && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px]">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            </div>
          )}
          <img
            src={imgError ? fallbackAvatar : currentImgSrc || fallbackAvatar}
            alt={player.name}
            onError={handleImageError}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-contain max-h-[190px] sm:max-h-[220px] filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:scale-105"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Player Name Banner */}
        <div className="relative z-20 -mt-2 bg-gradient-to-r from-slate-950/95 via-slate-900/95 to-slate-950/95 border-y border-amber-400/40 py-1.5 px-2 text-center shadow-md">
          <div className="text-base sm:text-lg font-black text-amber-200 tracking-wide truncate">
            {player.arabicName || player.name}
          </div>
          <div className="text-[11px] font-bold text-slate-400 truncate tracking-wider uppercase font-sans">
            {player.name}
          </div>
        </div>

        {/* Stats Grid */}
        {showStats && (
          <div className="relative z-20 bg-slate-950/80 p-2 border-t border-amber-500/30">
            <div className="grid grid-cols-6 gap-1 text-center text-slate-200">
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">PAC</span>
                <span className="font-black text-xs font-sans">{player.stats.pace}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">SHO</span>
                <span className="font-black text-xs font-sans">{player.stats.shooting}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">PAS</span>
                <span className="font-black text-xs font-sans">{player.stats.passing}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">DRI</span>
                <span className="font-black text-xs font-sans">{player.stats.dribbling}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">DEF</span>
                <span className="font-black text-xs font-sans">{player.stats.defending}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-400 font-bold">PHY</span>
                <span className="font-black text-xs font-sans">{player.stats.physical}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
