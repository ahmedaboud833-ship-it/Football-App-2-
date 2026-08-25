import React, { useState } from 'react';
import { Trophy, Medal, Crown, Search, Users, Sparkles, TrendingUp } from 'lucide-react';
import { sounds } from '../utils/audio';

export const LeaderboardView: React.FC = () => {
  const [tab, setTab] = useState<'global' | 'weekly' | 'friends'>('global');
  const [search, setSearch] = useState('');

  const leaderboardData = [
    {
      rank: 1,
      name: 'الكابتن ماجد',
      badge: '👑 بطل الساحة',
      matches: 140,
      wins: 112,
      draws: 18,
      losses: 10,
      winRate: '80.0%',
      points: 354,
      avatarBg: 'bg-amber-500 text-slate-950',
    },
    {
      rank: 2,
      name: 'سامي الجابر',
      badge: '🥈 ماستر ذهبي',
      matches: 125,
      wins: 95,
      draws: 15,
      losses: 15,
      winRate: '76.0%',
      points: 300,
      avatarBg: 'bg-slate-300 text-slate-950',
    },
    {
      rank: 3,
      name: 'أحمد (Ahmed FC)',
      badge: '🥉 أنت',
      isMe: true,
      matches: 120,
      wins: 75,
      draws: 15,
      losses: 30,
      winRate: '62.5%',
      points: 240,
      avatarBg: 'bg-amber-600 text-white',
    },
    {
      rank: 4,
      name: 'محمد صلاح الدين',
      badge: 'مهاجم فتاك',
      matches: 98,
      wins: 58,
      draws: 20,
      losses: 20,
      winRate: '59.1%',
      points: 194,
      avatarBg: 'bg-cyan-600 text-white',
    },
    {
      rank: 5,
      name: 'عمر التكتيكي',
      badge: 'مدير الصفقات',
      matches: 85,
      wins: 48,
      draws: 17,
      losses: 20,
      winRate: '56.4%',
      points: 161,
      avatarBg: 'bg-purple-600 text-white',
    },
    {
      rank: 6,
      name: 'علي القناص',
      badge: 'صائد النجوم',
      matches: 70,
      wins: 40,
      draws: 12,
      losses: 18,
      winRate: '57.1%',
      points: 132,
      avatarBg: 'bg-emerald-600 text-white',
    },
  ];

  const filtered = leaderboardData.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2 border border-amber-500/30">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-100">لوحة صدارة الأبطال العالمية 🏆</h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          ترتيب أفضل المدربين والمزايدين بناءً على الانتصارات وتجميع بطاقات النجوم
        </p>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        {/* Rank 2 */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center order-2 sm:order-1">
          <div className="w-16 h-16 rounded-2xl bg-slate-400 text-slate-950 font-black text-2xl flex items-center justify-center mb-3 shadow-lg">
            2
          </div>
          <h3 className="font-black text-lg text-slate-100">{leaderboardData[1].name}</h3>
          <span className="text-xs text-slate-400 mt-1">{leaderboardData[1].badge}</span>
          <div className="text-xl font-black text-slate-200 font-sans mt-3">
            {leaderboardData[1].points} نقطة
          </div>
        </div>

        {/* Rank 1 (Tallest / Highlighted) */}
        <div className="p-8 rounded-3xl bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-900 border-2 border-amber-500/60 text-center flex flex-col items-center justify-center order-1 sm:order-2 shadow-[0_0_30px_rgba(245,158,11,0.25)] transform sm:-translate-y-4">
          <Crown className="w-8 h-8 text-amber-400 mb-1 animate-bounce" />
          <div className="w-20 h-20 rounded-2xl bg-amber-500 text-slate-950 font-black text-3xl flex items-center justify-center mb-3 shadow-xl">
            1
          </div>
          <h3 className="font-black text-xl text-slate-100">{leaderboardData[0].name}</h3>
          <span className="text-xs text-amber-400 font-bold mt-1">{leaderboardData[0].badge}</span>
          <div className="text-2xl font-black text-amber-400 font-sans mt-3">
            {leaderboardData[0].points} نقطة
          </div>
        </div>

        {/* Rank 3 */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center order-3 sm:order-3">
          <div className="w-16 h-16 rounded-2xl bg-amber-700 text-white font-black text-2xl flex items-center justify-center mb-3 shadow-lg">
            3
          </div>
          <h3 className="font-black text-lg text-slate-100">{leaderboardData[2].name}</h3>
          <span className="text-xs text-amber-500 mt-1">{leaderboardData[2].badge}</span>
          <div className="text-xl font-black text-slate-200 font-sans mt-3">
            {leaderboardData[2].points} نقطة
          </div>
        </div>
      </div>

      {/* Filter & Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => {
                sounds.playTickSound();
                setTab('global');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === 'global' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              الترتيب العالمي
            </button>
            <button
              onClick={() => {
                sounds.playTickSound();
                setTab('weekly');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === 'weekly' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              دوري هذا الأسبوع
            </button>
            <button
              onClick={() => {
                sounds.playTickSound();
                setTab('friends');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                tab === 'friends' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              الأصدقاء
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث عن مدرب..."
              className="pr-10 pl-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-bold focus:outline-none focus:border-amber-500 transition w-56"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">المدرب</th>
                <th className="py-3 px-4">المباريات</th>
                <th className="py-3 px-4 text-emerald-400">فوز</th>
                <th className="py-3 px-4">تعادل</th>
                <th className="py-3 px-4 text-rose-400">هزيمة</th>
                <th className="py-3 px-4">نسبة الفوز</th>
                <th className="py-3 px-4 text-amber-400">النقاط</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((user) => (
                <tr
                  key={user.rank}
                  className={`hover:bg-slate-800/40 transition ${
                    user.isMe ? 'bg-amber-500/10 border-r-4 border-r-amber-500' : ''
                  }`}
                >
                  <td className="py-4 px-4 font-black font-sans text-slate-300">
                    {user.rank === 1 ? '🥇 1' : user.rank === 2 ? '🥈 2' : user.rank === 3 ? '🥉 3' : user.rank}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs ${user.avatarBg}`}
                      >
                        {user.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-100 flex items-center gap-2">
                          <span>{user.name}</span>
                          {user.isMe && (
                            <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-1.5 rounded">
                              أنت
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{user.badge}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-sans font-bold text-slate-300">{user.matches}</td>
                  <td className="py-4 px-4 font-sans font-black text-emerald-400">{user.wins}</td>
                  <td className="py-4 px-4 font-sans text-slate-400">{user.draws}</td>
                  <td className="py-4 px-4 font-sans text-rose-400">{user.losses}</td>
                  <td className="py-4 px-4 font-sans font-bold text-slate-200">{user.winRate}</td>
                  <td className="py-4 px-4 font-sans font-black text-amber-400 text-base">
                    {user.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
