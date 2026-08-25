import React, { useState } from 'react';
import {
  User,
  Trophy,
  Award,
  Flame,
  Zap,
  Shield,
  Sparkles,
  Edit3,
  Coins,
  Check,
  LogOut,
  UserPlus,
  Lock,
} from 'lucide-react';
import { UserProfile } from '../types';
import { UserAccount, AuthManager } from '../utils/auth';
import { sounds } from '../utils/audio';

interface ProfileViewProps {
  profile: UserProfile;
  currentUser: UserAccount | null;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onLogout: () => void;
  onOpenAuthModal: () => void;
}

const AVATAR_OPTIONS = ['⚽', '👑', '🦁', '🦅', '🏆', '⚡', '💎', '🔥', '🌟', '🎯'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  currentUser,
  onUpdateProfile,
  onLogout,
  onOpenAuthModal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.username || profile.username);
  const [clubInput, setClubInput] = useState(currentUser?.clubName || 'الفراعنة FC');
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser?.avatar || profile.avatar || '⚽');

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
          <Lock className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-100">يجب تسجيل الدخول لعرض الملف الشخصي</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          أنشئ حسابك الآن للمنافسة في المزادات، وحفظ تشكيلاتك ونتائج مبارياتك في Google Sheets.
        </p>
        <button
          onClick={onOpenAuthModal}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-base shadow-xl shadow-amber-500/20 hover:scale-105 transition"
        >
          تسجيل الدخول / إنشاء حساب 🚀
        </button>
      </div>
    );
  }

  const saveProfileData = () => {
    if (nameInput.trim()) {
      const updated = AuthManager.updateUserProfile({
        username: nameInput.trim(),
        clubName: clubInput.trim() || `${nameInput.trim()} FC`,
        avatar: selectedAvatar,
      });

      if (updated) {
        onUpdateProfile({
          username: updated.username,
          avatar: updated.avatar,
        });
      }
      setIsEditing(false);
      sounds.playTickSound();
    }
  };

  const achievements = [
    {
      id: 'ach_1',
      title: 'بطل المزاد الأول 👑',
      desc: 'الفوز بـ 10 مزادات كروية متتالية ضد المنافسين.',
      unlocked: true,
      color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    },
    {
      id: 'ach_2',
      title: 'سلسلة انتصارات نارية 🔥',
      desc: 'الفوز في 5 مباريات محاكاة متتالية بدون أي هزيمة.',
      unlocked: currentUser.wins >= 5,
      color: currentUser.wins >= 5 ? 'border-rose-500/40 bg-rose-500/10 text-rose-300' : 'border-slate-800 bg-slate-950/60 text-slate-500',
    },
    {
      id: 'ach_3',
      title: 'جامع الأساطير 💎',
      desc: 'شراء لاعب بتقييم 90+ في المزاد المباشر.',
      unlocked: true,
      color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
    },
    {
      id: 'ach_4',
      title: 'المدير الفني العبقري 🧠',
      desc: 'تفعيل بطاقة تكتيكية وتحقيق الفوز في الدقيقة 90+.',
      unlocked: currentUser.trophies >= 1,
      color: currentUser.trophies >= 1 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-slate-800 bg-slate-950/60 text-slate-500',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Profile Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center font-black text-4xl shadow-[0_0_25px_rgba(245,158,11,0.5)]">
            {currentUser.avatar || '⚽'}
          </div>

          <div>
            <div className="flex items-center gap-3">
              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="اسم المدرب"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-amber-500 text-slate-100 font-black text-base focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="اسم النادي"
                      value={clubInput}
                      onChange={(e) => setClubInput(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 font-black text-base focus:outline-none"
                    />
                    <button
                      onClick={saveProfileData}
                      className="p-2 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    {AVATAR_OPTIONS.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => setSelectedAvatar(av)}
                        className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border ${
                          selectedAvatar === av ? 'border-amber-500 bg-amber-500/30' : 'border-slate-800 bg-slate-950'
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-100">
                    {currentUser.username}
                  </h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-slate-400 hover:text-amber-400 transition"
                    title="تعديل بيانات الحساب"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </>
              )}

              <span className="text-xs font-black uppercase bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full font-sans">
                المستوى {currentUser.level}
              </span>
            </div>

            <div className="text-xs text-slate-400 mt-1">
              النادي: <strong className="text-amber-300 font-black">{currentUser.clubName}</strong> • البريد:{' '}
              <span className="font-mono text-slate-300">{currentUser.email}</span>
            </div>

            {/* XP Progress */}
            <div className="mt-3 max-w-sm space-y-1">
              <div className="flex justify-between text-[11px] font-bold text-slate-400 font-sans">
                <span>الخبرة (XP)</span>
                <span>{currentUser.xp} / 10,000 XP</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all"
                  style={{ width: `${Math.min(100, (currentUser.xp / 10000) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* User Coins, Trophies & Logout */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-5 py-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
            <Coins className="w-6 h-6 text-amber-400" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold">العملات الذهبية</div>
              <div className="text-lg font-black text-amber-400 font-sans">
                {currentUser.coins.toLocaleString()} 🪙
              </div>
            </div>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
            <Trophy className="w-6 h-6 text-emerald-400" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold">الكؤوس المحققة</div>
              <div className="text-lg font-black text-emerald-400 font-sans">{currentUser.trophies} 🏆</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="px-4 py-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center">
          <span className="text-xs text-slate-400 font-bold">المباريات الملعوبة</span>
          <div className="text-3xl font-black text-slate-100 font-sans mt-2">
            {currentUser.matchesPlayed}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center">
          <span className="text-xs text-slate-400 font-bold">الانتصارات</span>
          <div className="text-3xl font-black text-emerald-400 font-sans mt-2">{currentUser.wins}</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center">
          <span className="text-xs text-slate-400 font-bold">الهزائم</span>
          <div className="text-3xl font-black text-rose-400 font-sans mt-2">{currentUser.losses}</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center">
          <span className="text-xs text-slate-400 font-bold">نسبة الفوز</span>
          <div className="text-3xl font-black text-amber-400 font-sans mt-2">
            {currentUser.matchesPlayed > 0
              ? `${Math.round((currentUser.wins / currentUser.matchesPlayed) * 100)}%`
              : '0%'}
          </div>
        </div>
      </div>

      {/* Achievements Cards */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
        <h3 className="text-xl font-black text-slate-100 flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-400" />
          <span>الإنجازات والجوائز المكتسبة</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-5 rounded-2xl border flex items-start gap-4 transition ${ach.color}`}
            >
              <div className="w-12 h-12 rounded-xl bg-slate-950/80 flex items-center justify-center font-black text-xl flex-shrink-0">
                {ach.unlocked ? '🏆' : '🔒'}
              </div>
              <div>
                <h4 className="font-black text-base text-slate-100">{ach.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ach.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
