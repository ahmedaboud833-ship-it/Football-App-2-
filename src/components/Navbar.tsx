import React from 'react';
import {
  Trophy,
  Users,
  PlusCircle,
  LogIn,
  LogOut,
  Gavel,
  Shield,
  Play,
  User,
  Settings,
  Volume2,
  VolumeX,
  Sparkles,
  Coins,
  Lock,
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { UserAccount } from '../utils/auth';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  userBudget: number;
  userCoins: number;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  activeRoomCode?: string;
  hasActiveAuction?: boolean;
  onOpenGoogleSheetsModal?: () => void;
  currentUser: UserAccount | null;
  onOpenAuthModal: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  userBudget,
  userCoins,
  soundEnabled,
  setSoundEnabled,
  activeRoomCode,
  hasActiveAuction,
  currentUser,
  onOpenAuthModal,
  onLogout,
}) => {
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sounds.enabled = next;
    if (next) sounds.playTickSound();
  };

  const handleNavClick = (viewId: string, requiresAuth = false) => {
    sounds.playTickSound();
    if (requiresAuth && !currentUser) {
      onOpenAuthModal();
      return;
    }
    setCurrentView(viewId);
  };

  const navItems = [
    { id: 'landing', label: 'الرئيسية', icon: Trophy, requiresAuth: false },
    { id: 'create_room', label: 'إنشاء غرفة', icon: PlusCircle, requiresAuth: true },
    { id: 'join_room', label: 'انضمام', icon: LogIn, requiresAuth: true },
    ...(hasActiveAuction ? [{ id: 'auction', label: 'المزاد المباشر ⚡', icon: Gavel, highlight: true, requiresAuth: true }] : []),
    { id: 'squad', label: 'التشكيلة والتكتيك', icon: Shield, requiresAuth: true },
    { id: 'match', label: 'المباراة', icon: Play, requiresAuth: true },
    { id: 'leaderboard', label: 'لوحة الصدارة', icon: Trophy, requiresAuth: false },
    { id: 'profile', label: 'الملف الشخصي', icon: User, requiresAuth: true },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('landing')}
            className="flex items-center gap-2.5 group text-right focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.5)] transform group-hover:scale-105 transition-all">
              <Gavel className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight text-slate-100 flex items-center gap-1.5">
                <span>ساحة المزاد</span>
                <span className="text-[10px] uppercase font-extrabold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/30">
                  FC 25
                </span>
              </div>
              <div className="text-[11px] font-semibold text-slate-400 hidden sm:block">
                Football Auction Arena
              </div>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              const isLocked = item.requiresAuth && !currentUser;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id, item.requiresAuth)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all relative ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : item.highlight
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-400/40 animate-pulse'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {isLocked && <Lock className="w-3 h-3 text-amber-400/80 mr-0.5" />}
                </button>
              );
            })}
          </nav>

          {/* Right Action Widgets & User Auth Status */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User Account / Sign In Widget */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNavClick('profile', true)}
                  className="flex items-center gap-2 bg-slate-950/90 border border-amber-500/40 px-2.5 py-1 rounded-xl shadow-inner hover:border-amber-400 transition"
                  title="عرض الملف الشخصي"
                >
                  <span className="text-base">{currentUser.avatar || '⚽'}</span>
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-black text-slate-100 leading-tight truncate max-w-[100px]">
                      {currentUser.username}
                    </div>
                    <div className="text-[10px] font-bold text-amber-400">
                      مستوى {currentUser.level}
                    </div>
                  </div>
                </button>

                <button
                  onClick={onLogout}
                  title="تسجيل الخروج"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  sounds.playTickSound();
                  onOpenAuthModal();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-105 transition"
              >
                <LogIn className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
            )}

            {/* Live Budget Pill */}
            {currentUser && (
              <div className="hidden sm:flex items-center gap-2 bg-slate-950/80 border border-emerald-500/40 px-3 py-1.5 rounded-full shadow-inner">
                <span className="text-xs text-slate-400 font-medium">الميزانية:</span>
                <span className="text-xs font-black text-emerald-400 font-sans tracking-wide">
                  €{(userBudget / 1000000).toFixed(1)}M
                </span>
              </div>
            )}

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              title={soundEnabled ? 'كتم المؤثرات الصوتية' : 'تفعيل المؤثرات الصوتية'}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 transition"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
            </button>

            {/* Settings */}
            <button
              onClick={() => handleNavClick('settings')}
              className={`p-2 rounded-lg border transition ${
                currentView === 'settings'
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title="الإعدادات"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Submenu Bar */}
        <div className="lg:hidden flex items-center justify-between overflow-x-auto py-2 gap-1 border-t border-slate-800/80 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            const isLocked = item.requiresAuth && !currentUser;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.requiresAuth)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {isLocked && <Lock className="w-2.5 h-2.5 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
