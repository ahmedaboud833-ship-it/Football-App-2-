import React, { useState } from 'react';
import {
  Shield,
  Zap,
  UserCheck,
  Flame,
  Sparkles,
  Trophy,
  Play,
  Check,
  Swords,
  Users,
  Eye,
  Layers,
} from 'lucide-react';
import { Player, Coach, TacticalCard, GameMode, RoomPlayer } from '../types';
import { COACHES } from '../data/coachesData';
import { TACTICAL_CARDS } from '../data/tacticalCardsData';
import { sounds } from '../utils/audio';

interface SquadPitchViewProps {
  userSquad: Player[];
  oppSquad: Player[];
  oppName?: string;
  mode: GameMode;
  onGoToMatch: (coach: Coach, tacticalCard: TacticalCard) => void;
}

export const SquadPitchView: React.FC<SquadPitchViewProps> = ({
  userSquad,
  oppSquad,
  oppName = 'الخصم المنافس',
  mode,
  onGoToMatch,
}) => {
  const [selectedCoach, setSelectedCoach] = useState<Coach>(COACHES[0]);
  const [selectedCard, setSelectedCard] = useState<TacticalCard>(TACTICAL_CARDS[0]);
  const [viewMode, setViewMode] = useState<'both' | 'user' | 'opp'>('both');

  // Opponent Coach (AI pick)
  const oppCoach = COACHES[1] || COACHES[0];
  const oppCard = TACTICAL_CARDS[1] || TACTICAL_CARDS[0];

  // Calculate Base Stats for User Squad
  const userBaseAtk = userSquad.length
    ? Math.round(userSquad.reduce((acc, p) => acc + (p.stats.shooting + p.stats.pace) / 2, 0) / userSquad.length)
    : 80;
  const userBaseMid = userSquad.length
    ? Math.round(userSquad.reduce((acc, p) => acc + (p.stats.passing + p.stats.dribbling) / 2, 0) / userSquad.length)
    : 80;
  const userBaseDef = userSquad.length
    ? Math.round(userSquad.reduce((acc, p) => acc + (p.stats.defending + p.stats.physical) / 2, 0) / userSquad.length)
    : 80;

  // Boosted with Coach + Tactical Card
  const userTotalAtk = Math.min(99, userBaseAtk + selectedCoach.attackBonus + selectedCard.attackBoost);
  const userTotalMid = Math.min(99, userBaseMid + selectedCoach.midfieldBonus + selectedCard.midfieldBoost);
  const userTotalDef = Math.min(99, userBaseDef + selectedCoach.defenseBonus + selectedCard.defenseBoost);
  const userOVR = Math.round((userTotalAtk + userTotalMid + userTotalDef) / 3);

  // Calculate Opponent Stats
  const oppBaseAtk = oppSquad.length
    ? Math.round(oppSquad.reduce((acc, p) => acc + (p.stats.shooting + p.stats.pace) / 2, 0) / oppSquad.length)
    : 78;
  const oppBaseMid = oppSquad.length
    ? Math.round(oppSquad.reduce((acc, p) => acc + (p.stats.passing + p.stats.dribbling) / 2, 0) / oppSquad.length)
    : 78;
  const oppBaseDef = oppSquad.length
    ? Math.round(oppSquad.reduce((acc, p) => acc + (p.stats.defending + p.stats.physical) / 2, 0) / oppSquad.length)
    : 78;

  const oppTotalAtk = Math.min(99, oppBaseAtk + oppCoach.attackBonus + oppCard.attackBoost);
  const oppTotalMid = Math.min(99, oppBaseMid + oppCoach.midfieldBonus + oppCard.midfieldBoost);
  const oppTotalDef = Math.min(99, oppBaseDef + oppCoach.defenseBonus + oppCard.defenseBoost);
  const oppOVR = Math.round((oppTotalAtk + oppTotalMid + oppTotalDef) / 3);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
              {mode === 'classic' ? 'مواجهة 5 ضد 5 (5 لاعبين)' : 'مواجهة 11 ضد 11 (تشكيلة كاملة)'}
            </span>
            <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              اكتمل المزاد بنجاح ✨
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-2">
            <span>مقارنة التشكيلتين وجهاً لوجه</span>
            <Swords className="w-6 h-6 text-amber-400" />
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            استعرض تشكيلة فريقك وتشكيلة الخصم الناتجة عن المزاد قبل إطلاق صافرة البداية
          </p>
        </div>

        {/* View mode switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setViewMode('both')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
              viewMode === 'both'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>عرض التشكيلتين معاً</span>
          </button>
          <button
            onClick={() => setViewMode('user')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
              viewMode === 'user'
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>تشكيلتك فقط</span>
          </button>
          <button
            onClick={() => setViewMode('opp')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
              viewMode === 'opp'
                ? 'bg-rose-500 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>تشكيلة الخصم</span>
          </button>
        </div>
      </div>

      {/* Head-to-Head Comparative Bar */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <h3 className="text-sm font-black text-slate-300 mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>مقارنة القوة التكتيكية والإحصائيات</span>
          </span>
          <span className="text-xs text-slate-400 font-normal">تشكيلتك (أخضر) 🆚 الخصم (أحمر)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Attack */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-bold text-slate-400 block mb-1">خط الهجوم (ATK)</span>
            <div className="flex items-center justify-center gap-3 font-sans font-black text-xl">
              <span className="text-emerald-400">{userTotalAtk}</span>
              <span className="text-slate-600 text-sm">vs</span>
              <span className="text-rose-400">{oppTotalAtk}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${(userTotalAtk / (userTotalAtk + oppTotalAtk)) * 100}%` }}
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${(oppTotalAtk / (userTotalAtk + oppTotalAtk)) * 100}%` }}
              />
            </div>
          </div>

          {/* Midfield */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-bold text-slate-400 block mb-1">خط الوسط (MID)</span>
            <div className="flex items-center justify-center gap-3 font-sans font-black text-xl">
              <span className="text-emerald-400">{userTotalMid}</span>
              <span className="text-slate-600 text-sm">vs</span>
              <span className="text-rose-400">{oppTotalMid}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${(userTotalMid / (userTotalMid + oppTotalMid)) * 100}%` }}
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${(oppTotalMid / (userTotalMid + oppTotalMid)) * 100}%` }}
              />
            </div>
          </div>

          {/* Defense */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-bold text-slate-400 block mb-1">خط الدفاع (DEF)</span>
            <div className="flex items-center justify-center gap-3 font-sans font-black text-xl">
              <span className="text-emerald-400">{userTotalDef}</span>
              <span className="text-slate-600 text-sm">vs</span>
              <span className="text-rose-400">{oppTotalDef}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${(userTotalDef / (userTotalDef + oppTotalDef)) * 100}%` }}
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${(oppTotalDef / (userTotalDef + oppTotalDef)) * 100}%` }}
              />
            </div>
          </div>

          {/* Overall OVR */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-bold text-amber-400 block mb-1">التقييم العام (OVR)</span>
            <div className="flex items-center justify-center gap-3 font-sans font-black text-2xl">
              <span className="text-emerald-400">{userOVR}</span>
              <span className="text-slate-600 text-sm">vs</span>
              <span className="text-rose-400">{oppOVR}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${(userOVR / (userOVR + oppOVR)) * 100}%` }}
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${(oppOVR / (userOVR + oppOVR)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Pitches Arena Display */}
      <div
        className={`grid gap-8 ${
          viewMode === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* User Squad Pitch (Green Theme) */}
        {(viewMode === 'both' || viewMode === 'user') && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-emerald-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-lg font-black text-slate-100">تشكيلتك الرسمية (فريقك) 👑</h3>
              </div>
              <div className="text-xs bg-emerald-500/10 text-emerald-300 font-bold px-2.5 py-1 rounded-full border border-emerald-500/30">
                OVR {userOVR} • {userSquad.length} لاعبين
              </div>
            </div>

            <PitchBoard squad={userSquad} mode={mode} theme="green" />
          </div>
        )}

        {/* Opponent Squad Pitch (Red/Rose Theme) */}
        {(viewMode === 'both' || viewMode === 'opp') && (
          <div className="p-6 rounded-3xl bg-slate-900 border border-rose-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <h3 className="text-lg font-black text-slate-100">تشكيلة الخصم ({oppName}) ⚔️</h3>
              </div>
              <div className="text-xs bg-rose-500/10 text-rose-300 font-bold px-2.5 py-1 rounded-full border border-rose-500/30">
                OVR {oppOVR} • {oppSquad.length} لاعبين
              </div>
            </div>

            <PitchBoard squad={oppSquad} mode={mode} theme="rose" />
          </div>
        )}
      </div>

      {/* Coach & Strategy Selection for User Team */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Coach Selection */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            <span>اختر مدرب فريقك (Coach)</span>
          </h3>

          <div className="space-y-2.5">
            {COACHES.map((coach) => {
              const isSelected = selectedCoach.id === coach.id;
              return (
                <button
                  key={coach.id}
                  onClick={() => {
                    sounds.playTickSound();
                    setSelectedCoach(coach);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-right transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={coach.image}
                      alt={coach.arabicName}
                      className="w-11 h-11 rounded-xl object-cover border border-amber-500/30"
                    />
                    <div>
                      <div className="font-black text-sm text-slate-100">{coach.arabicName}</div>
                      <div className="text-xs text-amber-400/90 font-medium">
                        هجوم +{coach.attackBonus} • وسط +{coach.midfieldBonus} • دفاع +{coach.defenseBonus}
                      </div>
                    </div>
                  </div>

                  {isSelected && <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tactical Cards Selection */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-400" />
            <span>البطاقة التكتيكية للمباراة</span>
          </h3>

          <div className="space-y-2.5">
            {TACTICAL_CARDS.map((card) => {
              const isSelected = selectedCard.id === card.id;
              return (
                <button
                  key={card.id}
                  onClick={() => {
                    sounds.playTickSound();
                    setSelectedCard(card);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-right transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-black text-sm text-slate-100">{card.arabicTitle}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{card.description}</div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Start Match simulation Action button */}
      <div className="text-center pt-2">
        <button
          onClick={() => {
            sounds.playWinFanfare();
            onGoToMatch(selectedCoach, selectedCard);
          }}
          className="w-full max-w-xl mx-auto py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-lg shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:shadow-[0_0_40px_rgba(245,158,11,0.7)] hover:scale-[1.02] transition transform flex items-center justify-center gap-3"
        >
          <Play className="w-6 h-6 fill-slate-950" />
          <span>بدء محاكاة المباراة الرسمية ⚽</span>
        </button>
      </div>
    </div>
  );
};

// Reusable Realistic Pitch Board
interface PitchBoardProps {
  squad: Player[];
  mode: GameMode;
  theme: 'green' | 'rose';
}

const PitchBoard: React.FC<PitchBoardProps> = ({ squad, mode, theme }) => {
  const isGreen = theme === 'green';

  const backgroundStyle = isGreen
    ? 'radial-gradient(ellipse at center, #065f46 0%, #064e3b 60%, #022c22 100%)'
    : 'radial-gradient(ellipse at center, #831843 0%, #701a75 60%, #3b0764 100%)';

  const borderColor = isGreen ? 'border-emerald-500/40' : 'border-rose-500/40';

  if (mode === 'classic') {
    // 5 Players: ST, MID1, MID2, DEF, GK
    const assignedIds = new Set<string>();

    const getUniquePlayer = (pos: 'GK' | 'DEF' | 'MID' | 'FWD', index: number = 0): Player | undefined => {
      const matching = squad.filter((p) => p.simplifiedPosition === pos && !assignedIds.has(p.id));
      const player = matching[index];
      if (player) {
        assignedIds.add(player.id);
        return player;
      }
      return undefined;
    };

    // GK is strictly GK
    const gk = getUniquePlayer('GK');
    const def = getUniquePlayer('DEF');
    const mid1 = getUniquePlayer('MID');
    const mid2 = getUniquePlayer('MID');
    const st = getUniquePlayer('FWD');

    // For any empty outfield slot, only fill with unused non-GK players
    const unassignedOutfield = squad.filter(
      (p) => p.simplifiedPosition !== 'GK' && !assignedIds.has(p.id)
    );

    let outfieldIdx = 0;
    const finalSt = st || unassignedOutfield[outfieldIdx++] || undefined;
    const finalMid1 = mid1 || unassignedOutfield[outfieldIdx++] || undefined;
    const finalMid2 = mid2 || unassignedOutfield[outfieldIdx++] || undefined;
    const finalDef = def || unassignedOutfield[outfieldIdx++] || undefined;
    const finalGk = gk || squad.find((p) => p.simplifiedPosition === 'GK') || undefined;

    return (
      <div
        className={`w-full rounded-2xl min-h-[460px] p-4 flex flex-col justify-between relative overflow-hidden shadow-inner border-2 ${borderColor}`}
        style={{ background: backgroundStyle }}
      >
        {/* Line Markings */}
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/20 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-16 border-b-2 border-x-2 border-white/20 rounded-b-xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-36 h-16 border-t-2 border-x-2 border-white/20 rounded-t-xl" />

        {/* ST */}
        <div className="flex justify-center z-10">
          <PitchPlayerCard player={finalSt} role="ST" theme={theme} />
        </div>

        {/* MID 1 & 2 */}
        <div className="flex justify-around z-10 px-6">
          <PitchPlayerCard player={finalMid1} role="CM" theme={theme} />
          <PitchPlayerCard player={finalMid2} role="CAM" theme={theme} />
        </div>

        {/* DEF */}
        <div className="flex justify-center z-10">
          <PitchPlayerCard player={finalDef} role="CB" theme={theme} />
        </div>

        {/* GK */}
        <div className="flex justify-center z-10">
          <PitchPlayerCard player={finalGk} role="GK" theme={theme} />
        </div>
      </div>
    );
  } else {
    // 11 Players
    const fwds = squad.filter((p) => p.simplifiedPosition === 'FWD');
    const mids = squad.filter((p) => p.simplifiedPosition === 'MID');
    const defs = squad.filter((p) => p.simplifiedPosition === 'DEF');
    const gks = squad.filter((p) => p.simplifiedPosition === 'GK');

    return (
      <div
        className={`w-full rounded-2xl min-h-[520px] p-4 flex flex-col justify-between relative overflow-hidden shadow-inner border-2 ${borderColor}`}
        style={{ background: backgroundStyle }}
      >
        {/* Line Markings */}
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/20 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-16 border-b-2 border-x-2 border-white/20 rounded-b-xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-36 h-16 border-t-2 border-x-2 border-white/20 rounded-t-xl" />

        {/* FWD Line */}
        <div className="flex justify-around z-10 px-2">
          {fwds.slice(0, 3).map((p, i) => (
            <PitchPlayerCard
              key={i}
              player={p}
              role={i === 0 ? 'LW' : i === 1 ? 'ST' : 'RW'}
              theme={theme}
            />
          ))}
          {fwds.length === 0 && <PitchPlayerCard role="ST" theme={theme} />}
        </div>

        {/* MID Line */}
        <div className="flex justify-around z-10 px-2">
          {mids.slice(0, 3).map((p, i) => (
            <PitchPlayerCard
              key={i}
              player={p}
              role={i === 0 ? 'CM' : i === 1 ? 'CDM' : 'CAM'}
              theme={theme}
            />
          ))}
          {mids.length === 0 && <PitchPlayerCard role="MID" theme={theme} />}
        </div>

        {/* DEF Line */}
        <div className="flex justify-around z-10 px-1">
          {defs.slice(0, 4).map((p, i) => (
            <PitchPlayerCard
              key={i}
              player={p}
              role={i === 0 ? 'LB' : i === 1 ? 'CB' : i === 2 ? 'CB' : 'RB'}
              theme={theme}
            />
          ))}
          {defs.length === 0 && <PitchPlayerCard role="DEF" theme={theme} />}
        </div>

        {/* GK */}
        <div className="flex justify-center z-10">
          <PitchPlayerCard player={gks[0] || squad[squad.length - 1]} role="GK" theme={theme} />
        </div>
      </div>
    );
  }
};

// Player Card representation on the Pitch
const PitchPlayerCard: React.FC<{ player?: Player; role: string; theme: 'green' | 'rose' }> = ({
  player,
  role,
  theme,
}) => {
  const isGreen = theme === 'green';
  const roleBg = isGreen ? 'bg-amber-400 text-slate-950' : 'bg-rose-400 text-slate-950';
  const borderRing = isGreen ? 'border-amber-400/80 shadow-emerald-950' : 'border-rose-400/80 shadow-purple-950';

  return (
    <div className="flex flex-col items-center group cursor-pointer">
      <div
        className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl bg-slate-950/90 border-2 ${borderRing} shadow-lg flex flex-col items-center justify-between p-1.5 transform group-hover:scale-110 transition relative`}
      >
        <span
          className={`text-[8px] uppercase font-black px-1.5 py-0.2 rounded-full absolute -top-2 ${roleBg} shadow`}
        >
          {role}
        </span>

        {player ? (
          <>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-700 bg-slate-900 mt-1">
              <img
                src={player.image}
                alt={player.arabicName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <div className="text-center w-full">
              <span className="text-xs sm:text-sm font-black text-amber-300 font-sans leading-none block">
                {player.rating}
              </span>
              <span className="text-[9px] font-bold text-slate-200 truncate w-full block leading-tight">
                {player.arabicName || player.name}
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full">
            <span className="text-[10px] text-slate-500 font-bold">شاغر</span>
          </div>
        )}
      </div>
    </div>
  );
};
