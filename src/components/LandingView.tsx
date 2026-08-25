import React from 'react';
import {
  Play,
  PlusCircle,
  LogIn,
  Users,
  Trophy,
  Gavel,
  Shield,
  Zap,
  Sparkles,
  Award,
  Flame,
  CheckCircle2,
  Lock,
  UserPlus,
} from 'lucide-react';
import { GameMode } from '../types';
import { sounds } from '../utils/audio';
import { UserAccount } from '../utils/auth';

interface LandingViewProps {
  currentUser: UserAccount | null;
  onStartQuickGame: (mode: GameMode) => void;
  onCreateRoomClick: () => void;
  onJoinRoomClick: () => void;
  onExploreSquad: () => void;
  onOpenAuthModal: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  currentUser,
  onStartQuickGame,
  onCreateRoomClick,
  onJoinRoomClick,
  onExploreSquad,
  onOpenAuthModal,
}) => {
  const handleAction = (action: () => void) => {
    sounds.playTickSound();
    if (!currentUser) {
      onOpenAuthModal();
      return;
    }
    action();
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-16 lg:py-20">
        {/* Glow ambient background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-300 text-xs font-black mb-6 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>منصة المزاد الافتراضي وبناء التشكيلات الأولى عربياً</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-100 tracking-tight leading-none mb-6">
            ⚽ ابنِ فريقك • 💰 اربح المزاد
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 mt-2">
              🏆 كن بطل الساحة
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-3xl mx-auto mb-8 leading-relaxed font-medium">
            ادخل غرفة المزاد المباشر، نافس على ألمع نجوم كرة القدم العالميين ببطاقات FC 25 الحقيقية، ابنِ تشكيلتك التكتيكية مع أعظم المدربين، وخُض محاكاة المباريات الحماسية!
          </p>

          {/* Auth Gate Notification if not logged in */}
          {!currentUser ? (
            <div className="max-w-xl mx-auto mb-8 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-sm flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-3 text-right">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-100">
                    يلزم إنشاء حساب أو تسجيل الدخول لبدء اللعب
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    احصل على ميزانية €100M و25,000 كوينز فور تسجيلك!
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  sounds.playTickSound();
                  onOpenAuthModal();
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black hover:bg-amber-400 transition flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <UserPlus className="w-4 h-4" />
                <span>تسجيل حساب الآن</span>
              </button>
            </div>
          ) : (
            <div className="max-w-md mx-auto mb-8 p-3 rounded-2xl bg-slate-900/90 border border-emerald-500/30 flex items-center justify-center gap-3 shadow-lg">
              <span className="text-xl">{currentUser.avatar || '⚽'}</span>
              <span className="text-sm font-bold text-slate-200">
                مرحباً بك يا كابتن <strong className="text-emerald-400 font-black">{currentUser.username}</strong> ({currentUser.clubName})
              </span>
            </div>
          )}

          {/* Call to Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() =>
                handleAction(() => {
                  sounds.playWinFanfare();
                  onStartQuickGame('classic');
                })
              }
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-base sm:text-lg flex items-center gap-3 shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:shadow-[0_0_35px_rgba(245,158,11,0.7)] hover:scale-105 transition-all transform"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>العب الآن ⚔️ (مواجهة 5 ضد 5)</span>
              {!currentUser && <Lock className="w-4 h-4 text-slate-900 ml-1" />}
            </button>

            <button
              onClick={() => handleAction(onCreateRoomClick)}
              className="px-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold border border-slate-700 hover:border-amber-500/50 flex items-center gap-2.5 transition"
            >
              <PlusCircle className="w-5 h-5 text-amber-400" />
              <span>إنشاء غرفة مخصصة</span>
              {!currentUser && <Lock className="w-3.5 h-3.5 text-amber-400" />}
            </button>

            <button
              onClick={() => handleAction(onJoinRoomClick)}
              className="px-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold border border-slate-700 hover:border-emerald-500/50 flex items-center gap-2.5 transition"
            >
              <LogIn className="w-5 h-5 text-emerald-400" />
              <span>انضمام برمز الغرفة</span>
              {!currentUser && <Lock className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>
        </div>
      </section>

      {/* Live Stats */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4 shadow-lg hover:border-amber-500/30 transition">
            <div className="w-14 h-14 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-black text-slate-100 font-sans tracking-tight">
                15,420+
              </div>
              <div className="text-sm font-semibold text-slate-400">مدرب ولاعب مسجل</div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4 shadow-lg hover:border-emerald-500/30 transition">
            <div className="w-14 h-14 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-black text-slate-100 font-sans tracking-tight">
                84,200+
              </div>
              <div className="text-sm font-semibold text-slate-400">مباراة ملعوبة ومحاكاة</div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4 shadow-lg hover:border-cyan-500/30 transition">
            <div className="w-14 h-14 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Gavel className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-black text-slate-100 font-sans tracking-tight">
                3,250+
              </div>
              <div className="text-sm font-semibold text-slate-400">غرفة مزاد أسبوعياً</div>
            </div>
          </div>
        </div>
      </section>

      {/* How Game Works (4 Steps) */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-slate-100 mb-3">
            كيف تبدأ رحلة المزاد والمباراة؟
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto font-medium">
            4 خطوات سريعة تقودك من المزاد المباشر إلى التتويج بلقب البطولة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 relative group hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-black text-xl mb-4 border border-amber-500/20">
              1
            </div>
            <h3 className="text-lg font-black text-slate-100 mb-2">أنشئ حسابك والغرفة</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              سجل حسابك وحدد نوع المواجهة (5 ضد 5 سريعة أو 11 ضد 11 كبرى) مع ميزانية تبدأ من 100M يورو.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 relative group hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-black text-xl mb-4 border border-amber-500/20">
              2
            </div>
            <h3 className="text-lg font-black text-slate-100 mb-2">المزاد الساخن ⚡</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              زايد بذكاء في الوقت الحقيقي. الفائز بالصفقة يحصل على النجم، والطرف الآخر ينال بطاقة بديلة مجاناً!
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 relative group hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-black text-xl mb-4 border border-amber-500/20">
              3
            </div>
            <h3 className="text-lg font-black text-slate-100 mb-2">الخطة والمدرب</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              استعرض التشكيلتين في المستطيل الأخضر، اختر مدربك (جوارديولا، أنشيلوتي...) وفعل البطاقة التكتيكية.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 relative group hover:border-amber-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-black text-xl mb-4 border border-amber-500/20">
              4
            </div>
            <h3 className="text-lg font-black text-slate-100 mb-2">المحاكاة والتتويج</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              عِش أحداث المباراة دقيقة بدقيقة مع المؤثرات والتعليق وارفع الكأس ووثق انتصارك في Google Sheets.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
