import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Shield,
  Zap,
  Flame,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Swords,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Player, Coach, TacticalCard, MatchEvent, MatchResult } from '../types';
import { sounds } from '../utils/audio';

interface MatchSimulationViewProps {
  userSquad: Player[];
  oppSquad?: Player[];
  oppName?: string;
  userCoach?: Coach;
  userTacticalCard?: TacticalCard;
  onMatchComplete: (result: MatchResult) => void;
  onPlayAgain: () => void;
}

export const MatchSimulationView: React.FC<MatchSimulationViewProps> = ({
  userSquad,
  oppSquad = [],
  oppName = 'الخصم المنافس',
  userCoach,
  userTacticalCard,
  onMatchComplete,
  onPlayAgain,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMinute, setCurrentMinute] = useState(0);
  const [userScore, setUserScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [simSpeed, setSimSpeed] = useState<'normal' | 'fast' | 'instant'>('normal');

  const eventsEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate User Team Stats
  const baseAttack = userSquad.length
    ? Math.round(
        userSquad.reduce((acc, p) => acc + (p.stats.shooting + p.stats.pace) / 2, 0) /
          userSquad.length
      )
    : 82;
  const baseMidfield = userSquad.length
    ? Math.round(
        userSquad.reduce((acc, p) => acc + (p.stats.passing + p.stats.dribbling) / 2, 0) /
          userSquad.length
      )
    : 81;
  const baseDefense = userSquad.length
    ? Math.round(
        userSquad.reduce((acc, p) => acc + (p.stats.defending + p.stats.physical) / 2, 0) /
          userSquad.length
      )
    : 80;

  const userAttack = Math.min(
    99,
    baseAttack + (userCoach?.attackBonus || 5) + (userTacticalCard?.attackBoost || 0)
  );
  const userMidfield = Math.min(
    99,
    baseMidfield + (userCoach?.midfieldBonus || 5) + (userTacticalCard?.midfieldBoost || 0)
  );
  const userDefense = Math.min(
    99,
    baseDefense + (userCoach?.defenseBonus || 5) + (userTacticalCard?.defenseBoost || 0)
  );
  const userOverall = Math.round((userAttack + userMidfield + userDefense) / 3);

  // Opponent Team Stats from actual oppSquad
  const oppBaseAtk = oppSquad.length
    ? Math.round(
        oppSquad.reduce((acc, p) => acc + (p.stats.shooting + p.stats.pace) / 2, 0) /
          oppSquad.length
      )
    : 80;
  const oppBaseMid = oppSquad.length
    ? Math.round(
        oppSquad.reduce((acc, p) => acc + (p.stats.passing + p.stats.dribbling) / 2, 0) /
          oppSquad.length
      )
    : 79;
  const oppBaseDef = oppSquad.length
    ? Math.round(
        oppSquad.reduce((acc, p) => acc + (p.stats.defending + p.stats.physical) / 2, 0) /
          oppSquad.length
      )
    : 78;

  const oppAttack = Math.min(99, oppBaseAtk + 5);
  const oppMidfield = Math.min(99, oppBaseMid + 5);
  const oppDefense = Math.min(99, oppBaseDef + 5);
  const oppOverall = Math.round((oppAttack + oppMidfield + oppDefense) / 3);

  const getSpeedInterval = () => {
    switch (simSpeed) {
      case 'fast':
        return 200;
      case 'instant':
        return 30;
      default:
        return 550;
    }
  };

  // Generate minute match events (Total match goals capped strictly at 7)
  const getMinuteEvent = (
    minute: number,
    currentU: number,
    currentO: number
  ): { event: MatchEvent; updatedUserScore: number; updatedOppScore: number } | null => {
    const scorers = userSquad.length ? userSquad : [{ arabicName: 'النجم', name: 'Player' }];
    const randomUserPlayer = scorers[Math.floor(Math.random() * scorers.length)];

    const oppPlayers = oppSquad.length ? oppSquad : [{ arabicName: 'مهاجم الخصم', name: 'Opponent' }];
    const randomOppPlayer = oppPlayers[Math.floor(Math.random() * oppPlayers.length)];

    const totalGoalsSoFar = currentU + currentO;
    const canScoreMore = totalGoalsSoFar < 7;

    // Probability calculated from stat difference
    const diff = userOverall - oppOverall;
    const userGoalChance = Math.max(0.02, Math.min(0.065, 0.042 + diff * 0.003));
    const oppGoalChance = Math.max(0.018, Math.min(0.055, 0.035 - diff * 0.0025));

    const roll = Math.random();

    if (canScoreMore && roll < userGoalChance && minute > 5 && currentU < 5) {
      sounds.playGoalSound();
      const newScore = currentU + 1;
      return {
        event: {
          minute,
          type: 'goal',
          team: 'user',
          player: randomUserPlayer.arabicName || randomUserPlayer.name,
          text: `⚽ هددددف رااائع لفريقك! تسديدة صاروخية من النجم ${randomUserPlayer.arabicName || randomUserPlayer.name} تسكن شباك الخصم! 🔥`,
          score: { user: newScore, opponent: currentO },
        },
        updatedUserScore: newScore,
        updatedOppScore: currentO,
      };
    } else if (canScoreMore && roll < userGoalChance + oppGoalChance && minute > 8 && currentO < 5) {
      sounds.playTickSound();
      const newScore = currentO + 1;
      return {
        event: {
          minute,
          type: 'goal',
          team: 'opponent',
          player: randomOppPlayer.arabicName || randomOppPlayer.name,
          text: `⚽ هدف لفريق الخصم (${oppName}) عن طريق اللاعب ${randomOppPlayer.arabicName || randomOppPlayer.name} بعد هجمة مرتدة.`,
          score: { user: currentU, opponent: newScore },
        },
        updatedUserScore: currentU,
        updatedOppScore: newScore,
      };
    } else if (Math.random() < 0.12) {
      const saveQuotes = [
        `🧤 تصدٍ أسطوري من حارس مرمى فريقك يحرم الخصم من هدف محقق!`,
        `💥 تسديدة قوية لفريقك تصطدم بالعارضة وسط حماس الجماهير!`,
        `🎯 تمريرة حريرية في العمق تقطعها دفاعات فريقك ببراعة.`,
        `⚡ انطلاقة سريعة من ${randomUserPlayer.arabicName || 'المهاجم'} ولكن الدفاع يتدخل في اللحظة الأخيرة.`,
      ];
      return {
        event: {
          minute,
          type: 'chance',
          team: Math.random() > 0.5 ? 'user' : 'opponent',
          text: saveQuotes[Math.floor(Math.random() * saveQuotes.length)],
          score: { user: currentU, opponent: currentO },
        },
        updatedUserScore: currentU,
        updatedOppScore: currentO,
      };
    }
    return null;
  };

  // Kickoff automatically
  useEffect(() => {
    setIsPlaying(true);
    sounds.playWhistleSound();
    setEvents([
      {
        minute: 1,
        type: 'whistle',
        team: 'user',
        text: `📢 صافرة البداية! انطلاق المواجهة المباشرة بين فريقك و ${oppName}! ⚔️`,
        score: { user: 0, opponent: 0 },
      },
    ]);
  }, []);

  // Tick simulation
  useEffect(() => {
    if (isPlaying && currentMinute < 90 && !isFinished) {
      timerRef.current = setTimeout(() => {
        setCurrentMinute((prev) => {
          const nextMin = prev + 1;
          const evData = getMinuteEvent(nextMin, userScore, oppScore);
          if (evData) {
            setUserScore(evData.updatedUserScore);
            setOppScore(evData.updatedOppScore);
            setEvents((prevEvents) => [...prevEvents, evData.event]);
          }
          return nextMin;
        });
      }, getSpeedInterval());
    } else if (currentMinute >= 90 && !isFinished) {
      setIsFinished(true);
      setIsPlaying(false);
      sounds.playWhistleSound();

      const isUserWin = userScore > oppScore;
      const isDraw = userScore === oppScore;

      if (isUserWin) {
        sounds.playWinFanfare();
        try {
          confetti({
            particleCount: 120,
            spread: 90,
            origin: { y: 0.5 },
          });
        } catch {}
      }

      const matchResult: MatchResult = {
        userTeamName: 'فريقك (Your Squad)',
        oppTeamName: oppName,
        userScore,
        oppScore,
        userStats: { attack: userAttack, midfield: userMidfield, defense: userDefense, overall: userOverall },
        oppStats: { attack: oppAttack, midfield: oppMidfield, defense: oppDefense, overall: oppOverall },
        events,
        winner: isUserWin ? 'user' : isDraw ? 'draw' : 'opponent',
        pointsEarned: isUserWin ? 3 : isDraw ? 1 : 0,
        coinsEarned: isUserWin ? 25000 : isDraw ? 10000 : 5000,
        xpEarned: isUserWin ? 200 : isDraw ? 100 : 50,
      };

      onMatchComplete(matchResult);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentMinute, simSpeed, isFinished, userScore, oppScore]);

  useEffect(() => {
    eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Scoreboard Jumbo Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6 text-center">
          {/* User Team */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 font-black text-2xl flex items-center justify-center border border-emerald-500/40 shadow-lg mb-2">
              👑
            </div>
            <h3 className="text-xl font-black text-slate-100">فريقك (Your Squad)</h3>
            <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/20 mt-1">
              OVR {userOverall} • {userSquad.length} لاعبين
            </span>
          </div>

          {/* Central Live Score */}
          <div className="flex flex-col items-center">
            <div className="text-xs font-black uppercase tracking-widest text-amber-400 mb-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>
                {currentMinute >= 90
                  ? 'نهاية المباراة (صافرة النهاية) 🏁'
                  : `مباشر: الدقيقة ${currentMinute}' ⏱️`}
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 bg-slate-950 px-8 py-3 rounded-2xl border border-slate-800 shadow-inner">
              <span className="text-4xl sm:text-5xl font-black text-emerald-400 font-mono">
                {userScore}
              </span>
              <span className="text-2xl font-black text-slate-600">-</span>
              <span className="text-4xl sm:text-5xl font-black text-rose-400 font-mono">
                {oppScore}
              </span>
            </div>

            {/* Sim Speeds */}
            <div className="flex items-center gap-1 mt-3 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setSimSpeed('normal')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  simSpeed === 'normal' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                1x عادي
              </button>
              <button
                onClick={() => setSimSpeed('fast')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  simSpeed === 'fast' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                2x سريع
              </button>
              <button
                onClick={() => setSimSpeed('instant')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  simSpeed === 'instant' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                ⚡ فوري
              </button>
            </div>
          </div>

          {/* Opponent Team */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 font-black text-2xl flex items-center justify-center border border-rose-500/40 shadow-lg mb-2">
              ⚔️
            </div>
            <h3 className="text-xl font-black text-slate-100">{oppName}</h3>
            <span className="text-xs text-rose-400 font-bold bg-rose-500/10 px-3 py-0.5 rounded-full border border-rose-500/20 mt-1">
              OVR {oppOverall} • {oppSquad.length || userSquad.length} لاعبين
            </span>
          </div>
        </div>
      </div>

      {/* Main Match Arena: Commentary Feed & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Commentary Feed (2 Cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col h-[480px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <h3 className="text-sm font-black text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span>التعليق المباشر وأحداث المباراة</span>
            </h3>
            <span className="text-xs text-slate-400">ملعب أرينا الدولي 🏟️</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 no-scrollbar">
            {events.map((ev, index) => {
              const isGoal = ev.type === 'goal';
              const isUser = ev.team === 'user';
              return (
                <div
                  key={index}
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm font-medium transition-all ${
                    isGoal
                      ? isUser
                        ? 'bg-emerald-500/20 border-2 border-emerald-500/50 text-emerald-200 shadow-lg shadow-emerald-500/10'
                        : 'bg-rose-500/20 border-2 border-rose-500/50 text-rose-200'
                      : 'bg-slate-950/80 border border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="text-amber-400 font-mono text-xs">الدقيقة {ev.minute}'</span>
                    {isGoal && (
                      <span
                        className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-black ${
                          isUser ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                        }`}
                      >
                        هدف ⚽
                      </span>
                    )}
                  </div>
                  <div>{ev.text}</div>
                </div>
              );
            })}
            <div ref={eventsEndRef} />
          </div>
        </div>

        {/* Post Match Result or Live Stats (1 Col) */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-200 pb-3 border-b border-slate-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>مؤشرات المباراة الحية</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1 text-slate-400">
                  <span>هجوم فريقك ({userAttack})</span>
                  <span>هجوم الخصم ({oppAttack})</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex border border-slate-800">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(userAttack / (userAttack + oppAttack)) * 100}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${(oppAttack / (userAttack + oppAttack)) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1 text-slate-400">
                  <span>وسط فريقك ({userMidfield})</span>
                  <span>وسط الخصم ({oppMidfield})</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex border border-slate-800">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(userMidfield / (userMidfield + oppMidfield)) * 100}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${(oppMidfield / (userMidfield + oppMidfield)) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1 text-slate-400">
                  <span>دفاع فريقك ({userDefense})</span>
                  <span>دفاع الخصم ({oppDefense})</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex border border-slate-800">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(userDefense / (userDefense + oppDefense)) * 100}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${(oppDefense / (userDefense + oppDefense)) * 100}%` }} />
                </div>
              </div>
            </div>

            {isFinished && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2 mt-4 animate-in fade-in zoom-in duration-300">
                <div className="text-3xl">
                  {userScore > oppScore ? '🏆' : userScore === oppScore ? '🤝' : '💔'}
                </div>
                <h4 className="text-lg font-black text-slate-100">
                  {userScore > oppScore
                    ? 'انتصار مستحق وساحق! 🌟'
                    : userScore === oppScore
                    ? 'تعادل مثير وقوي! 🤝'
                    : 'هزيمة غير محظوظة، حاول مجدداً! 💪'}
                </h4>
                <div className="text-xs text-amber-400 font-bold">
                  +{userScore > oppScore ? '25,000' : '10,000'} كوينز • +{userScore > oppScore ? '200' : '100'} XP
                </div>
              </div>
            )}
          </div>

          {isFinished && (
            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={onPlayAgain}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>بدء مزاد ومواجهة جديدة 🚀</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
