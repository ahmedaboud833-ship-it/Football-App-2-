import React, { useState } from 'react';
import {
  User,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Trophy,
  CheckCircle2,
  AlertCircle,
  X,
  LogIn,
  UserPlus,
  Coins,
  Flame,
  Zap,
} from 'lucide-react';
import { AuthManager, UserAccount } from '../utils/auth';
import { sounds } from '../utils/audio';

interface AuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onAuthSuccess: (user: UserAccount) => void;
  requiredPrompt?: string;
  isClosable?: boolean;
}

const AVATAR_OPTIONS = ['⚽', '👑', '🦁', '🦅', '🏆', '⚡', '💎', '🔥', '🌟', '🎯'];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  requiredPrompt,
  isClosable = true,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>('register');

  // Sign In Form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up Form
  const [regUsername, setRegUsername] = useState('');
  const [regClubName, setRegClubName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAvatar, setRegAvatar] = useState('⚽');

  // Status & Alerts
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    setTimeout(() => {
      const res = AuthManager.login(loginIdentifier, loginPassword);
      setIsLoading(false);

      if (res.success && res.user) {
        sounds.playWinFanfare();
        setSuccessMsg(res.message);
        setTimeout(() => {
          onAuthSuccess(res.user!);
          if (onClose) onClose();
        }, 600);
      } else {
        sounds.playWarningSound();
        setErrorMsg(res.message);
      }
    }, 350);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    setTimeout(() => {
      const res = AuthManager.register({
        username: regUsername,
        clubName: regClubName,
        email: regEmail,
        password: regPassword,
        avatar: regAvatar,
      });
      setIsLoading(false);

      if (res.success && res.user) {
        sounds.playWinFanfare();
        setSuccessMsg(res.message);
        setTimeout(() => {
          onAuthSuccess(res.user!);
          if (onClose) onClose();
        }, 700);
      } else {
        sounds.playWarningSound();
        setErrorMsg(res.message);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/40 rounded-3xl w-full max-w-xl shadow-[0_0_60px_rgba(245,158,11,0.2)] overflow-hidden my-6">
        {/* Header Banner */}
        <div className="p-6 bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-950 border-b border-slate-800 relative">
          {isClosable && onClose && (
            <button
              onClick={onClose}
              className="absolute top-5 left-5 w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black text-2xl shadow-[0_0_20px_rgba(245,158,11,0.5)]">
              {tab === 'register' ? <UserPlus className="w-7 h-7" /> : <LogIn className="w-7 h-7" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-slate-100">
                  {tab === 'register' ? 'إنشاء حساب مدرب جديد' : 'تسجيل الدخول إلى حسابك'}
                </h2>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  مطلوب للعب 🔒
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 font-medium">
                {requiredPrompt || 'يجب تسجيل الدخول أو إنشاء حساب لبدء المزاد والمنافسات وحفظ تشكيلاتك'}
              </p>
            </div>
          </div>

          {/* Starter perks pill */}
          <div className="mt-4 flex flex-wrap items-center gap-3 pt-3 border-t border-slate-800/80 text-[11px] font-bold text-amber-300/90">
            <span className="flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              ميزانية مزاد €100,000,000
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              25,000 كوينز ترحيبية
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              مزامنة فورية مع Google Sheets
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-950/70 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => {
              sounds.playTickSound();
              setTab('register');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-3 rounded-2xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 ${
              tab === 'register'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>إنشاء حساب جديد</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTickSound();
              setTab('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-3 rounded-2xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 ${
              tab === 'login'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>تسجيل الدخول</span>
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {tab === 'register' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Username */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>اسم المدرب / المستخدم *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: أحمد عبد الله"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                  />
                </div>

                {/* Club Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>اسم النادي الخاص بك</span>
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: الفراعنة FC"
                    value={regClubName}
                    onChange={(e) => setRegClubName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  <span>البريد الإلكتروني *</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>كلمة المرور *</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                />
              </div>

              {/* Choose Avatar */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>اختر شعار ناديك</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => {
                        sounds.playTickSound();
                        setRegAvatar(av);
                      }}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition border ${
                        regAvatar === av
                          ? 'bg-amber-500/20 border-amber-500 scale-110 shadow-lg shadow-amber-500/30'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-600 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Register Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-base shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 hover:scale-[1.01] transition disabled:opacity-50"
              >
                <UserPlus className="w-5 h-5" />
                <span>{isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب وبدء اللعب 🚀'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Identifier */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>اسم المستخدم أو البريد الإلكتروني</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="أدخل اسمك أو بريدك المسجل"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>كلمة المرور</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-bold focus:border-amber-500 focus:outline-none placeholder:text-slate-600"
                />
              </div>

              {/* Submit Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-base shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 hover:scale-[1.01] transition disabled:opacity-50"
              >
                <LogIn className="w-5 h-5" />
                <span>{isLoading ? 'جاري التحقق...' : 'تسجيل الدخول ومتابعة المزاد ⚽'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
