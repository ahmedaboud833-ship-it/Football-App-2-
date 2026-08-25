import React, { useState } from 'react';
import { LogIn, Key, Globe, Users, Zap, Shield, ArrowRight } from 'lucide-react';
import { GameMode } from '../types';
import { sounds } from '../utils/audio';

interface JoinRoomViewProps {
  onJoinByCode: (code: string) => void;
  onJoinPublicRoom: (roomName: string, mode: GameMode) => void;
  onCancel: () => void;
}

export const JoinRoomView: React.FC<JoinRoomViewProps> = ({
  onJoinByCode,
  onJoinPublicRoom,
  onCancel,
}) => {
  const [code, setCode] = useState('');

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length >= 4) {
      sounds.playTickSound();
      onJoinByCode(code.trim().toUpperCase());
    }
  };

  const publicRooms = [
    {
      id: 'room_1',
      code: 'A7K92P',
      name: 'دوري أبطال النخبة 2025',
      mode: 'classic' as GameMode,
      players: '3/5',
      badge: 'كلاسيك ⚡',
      color: 'border-amber-500/40 text-amber-300',
    },
    {
      id: 'room_2',
      code: 'FC8891',
      name: 'تحدي المحترفين برو ماكس',
      mode: 'promax' as GameMode,
      players: '8/11',
      badge: 'برو ماكس 👑',
      color: 'border-emerald-500/40 text-emerald-300',
    },
    {
      id: 'room_3',
      code: 'STAR07',
      name: 'مزاد أساطير كرة القدم العربية',
      mode: 'classic' as GameMode,
      players: '4/5',
      badge: 'كلاسيك ⚡',
      color: 'border-cyan-500/40 text-cyan-300',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Join By Code Card */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
          <Key className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-black text-slate-100 mb-2">الانضمام عبر رمز الغرفة</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
          أدخل رمز الغرفة المكون من 6 خانات (مثل: <strong className="text-amber-400 font-mono">A7K92P</strong>)
        </p>

        <form onSubmit={handleCodeSubmit} className="max-w-md mx-auto space-y-4">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="A7K92P"
            maxLength={8}
            className="w-full px-6 py-4 rounded-2xl bg-slate-950 border-2 border-slate-700 focus:border-amber-500 text-center font-mono text-3xl font-black tracking-widest text-amber-300 uppercase focus:outline-none transition"
            required
          />

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-base shadow-lg shadow-amber-500/25 hover:scale-[1.02] transition"
          >
            دخول صالة الانتظار الآن
          </button>
        </form>
      </div>

      {/* Public Rooms List */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-black text-slate-100">الغرف العامة المتاحة حالياً</h3>
          </div>
          <span className="text-xs text-slate-400 font-bold">تحديث حي 🟢</span>
        </div>

        <div className="space-y-3">
          {publicRooms.map((room) => (
            <div
              key={room.id}
              className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 flex flex-wrap items-center justify-between gap-4 transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-100 text-base">{room.name}</span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-slate-900 ${room.color}`}
                  >
                    {room.badge}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                  <span>الرمز: <strong className="text-slate-200 font-mono">{room.code}</strong></span>
                  <span>•</span>
                  <span>اللاعبون: <strong className="text-emerald-400 font-sans">{room.players}</strong></span>
                </div>
              </div>

              <button
                onClick={() => {
                  sounds.playTickSound();
                  onJoinPublicRoom(room.name, room.mode);
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-black text-xs transition-all border border-slate-700"
              >
                انضمام للغرفة
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
