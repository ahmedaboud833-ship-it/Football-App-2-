import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Copy,
  Check,
  Play,
  Send,
  MessageSquare,
  Sparkles,
  Shield,
  Zap,
  CheckCircle2,
  Clock,
  Bot,
  Crown,
  Swords,
} from 'lucide-react';
import { Room, RoomPlayer, ChatMessage } from '../types';
import { sounds } from '../utils/audio';

interface LobbyViewProps {
  room: Room;
  currentUserPlayerId: string;
  onToggleReady: () => void;
  onStartAuction: () => void;
  onSendMessage: (text: string) => void;
  chatMessages: ChatMessage[];
  onAddAiOpponent?: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  room,
  currentUserPlayerId,
  onToggleReady,
  onStartAuction,
  onSendMessage,
  chatMessages,
  onAddAiOpponent,
}) => {
  const [copied, setCopied] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const copyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    sounds.playTickSound();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMsg.trim()) {
      onSendMessage(inputMsg.trim());
      setInputMsg('');
      sounds.playTickSound();
    }
  };

  const hostPlayer = room.players[0];
  const secondPlayer = room.players[1];
  const isCurrentUserHost = hostPlayer?.id === currentUserPlayerId;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Lobby Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
              {room.mode === 'classic' ? 'مواجهة 5 ضد 5 (5 لاعبين)' : 'مواجهة 11 ضد 11 (11 لاعباً)'}
            </span>
            <span className="text-xs text-slate-400">
              • نوع الغرفة: <strong className="text-amber-400">{room.type === 'private' ? '🔒 خاصة (برمز)' : '🌐 عامة'}</strong>
            </span>
            <span className="text-xs text-slate-400">
              • الميزانية: <strong className="text-emerald-400">€{(room.defaultBudget / 1000000).toFixed(0)}M</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100">{room.name}</h1>
        </div>

        {/* Room Code Badge */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-950 px-5 py-3 rounded-2xl border border-slate-700 flex items-center gap-3">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">رمز الغرفة (1v1)</div>
              <div className="text-xl font-black font-mono tracking-widest text-amber-300">
                {room.code}
              </div>
            </div>
            <button
              onClick={copyCode}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition"
              title="نسخ رمز الغرفة"
            >
              {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: 2 Players 1v1 Slots & Room Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Players List (2 Cols on lg) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-black text-slate-100">
                  طرفا المواجهة (1v1) - ({room.players.length} / 2)
                </h3>
              </div>
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> مواجهة حية مباشرة
              </span>
            </div>

            {/* 2 Player Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {/* Slot 1: Host */}
              {hostPlayer ? (
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between transition ${
                    hostPlayer.id === currentUserPlayerId
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/5'
                      : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-black text-lg flex items-center justify-center shadow">
                      {hostPlayer.avatar || '👑'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-100 text-sm font-black">
                          {hostPlayer.name}
                        </strong>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold">
                          {hostPlayer.id === currentUserPlayerId ? '(أنت - المضيف 👑)' : '(المضيف 👑)'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        الميزانية: €{(hostPlayer.budget / 1000000).toFixed(0)}M
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> جاهز
                  </span>
                </div>
              ) : null}

              {/* Slot 2: Guest / Opponent or Waiting */}
              {secondPlayer ? (
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between transition ${
                    secondPlayer.id === currentUserPlayerId
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/5'
                      : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-rose-500 text-white font-black text-lg flex items-center justify-center shadow">
                      {secondPlayer.avatar || '⚔️'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-100 text-sm font-black">
                          {secondPlayer.name}
                        </strong>
                        <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.2 rounded font-bold">
                          {secondPlayer.id === currentUserPlayerId ? '(أنت - المنافس ⚔️)' : '(المنافس ⚔️)'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        الميزانية: €{(secondPlayer.budget / 1000000).toFixed(0)}M
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> متصل وجاهز
                  </span>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/40 flex flex-col items-center justify-center text-center py-6 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center">
                    <Clock className="w-5 h-5 animate-spin" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-300">في انتظار انضمام صديق بالرمز...</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono">الرمز: {room.code}</div>
                  </div>
                  {onAddAiOpponent && (
                    <button
                      onClick={onAddAiOpponent}
                      className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>إضافة منافس ذكاء اصطناعي (AI) الآن</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={copyCode}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم نسخ الرمز!' : 'نسخ رمز الغرفة لأرساله لصديق'}</span>
            </button>

            {isCurrentUserHost ? (
              <button
                onClick={() => {
                  sounds.playWinFanfare();
                  onStartAuction();
                }}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:scale-105 transition flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>بدء المزاد فوراً ⚡</span>
              </button>
            ) : (
              <div className="px-6 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-amber-300 font-bold text-xs flex items-center gap-2">
                <Clock className="w-4 h-4 animate-spin text-amber-400" />
                <span>أنت متصل بالغرفة! في انتظار إشارة المضيف لبدء المزاد ⏳</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Lobby Chat (1 Col) */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col h-[520px]">
          <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-800">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-black text-slate-100">دردشة صالة الانتظار</h3>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 no-scrollbar">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.isSystem
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-200 text-center font-bold'
                    : msg.senderId === currentUserPlayerId
                    ? 'bg-amber-500/20 border border-amber-500/30 text-slate-100 ml-4'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 mr-4'
                }`}
              >
                {!msg.isSystem && (
                  <div className="font-black text-amber-400 mb-1 flex items-center justify-between">
                    <span>{msg.senderName}</span>
                    <span className="text-[10px] text-slate-500 font-sans">{msg.timestamp}</span>
                  </div>
                )}
                <div>{msg.text}</div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSend} className="pt-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="اكتب رسالتك للمنافس..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-medium focus:outline-none focus:border-amber-500 transition"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
