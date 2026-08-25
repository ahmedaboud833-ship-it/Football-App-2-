import React, { useState } from 'react';
import { PlusCircle, Shield, Zap, Trophy, Copy, Check, Users, ArrowRight } from 'lucide-react';
import { GameMode, Room } from '../types';
import { sounds } from '../utils/audio';

interface CreateRoomViewProps {
  onRoomCreated: (roomConfig: {
    name: string;
    mode: GameMode;
    type: 'public' | 'private';
    budget: number;
    auctionTime: number;
  }) => void;
  onCancel: () => void;
}

export const CreateRoomView: React.FC<CreateRoomViewProps> = ({
  onRoomCreated,
  onCancel,
}) => {
  const [roomName, setRoomName] = useState('غرفة الأبطال');
  const [mode, setMode] = useState<GameMode>('classic');
  const [type, setType] = useState<'public' | 'private'>('public');
  const [budget, setBudget] = useState(100000000);
  const [auctionTime, setAuctionTime] = useState(30);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playTickSound();
    onRoomCreated({
      name: roomName || 'غرفة الأبطال',
      mode,
      type,
      budget,
      auctionTime,
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
            <PlusCircle className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-slate-100 mb-2">إنشاء غرفة مزاد جديدة</h2>
          <p className="text-sm text-slate-400">حدد إعدادات اللعبة وشارك الرمز مع أصدقائك</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Room Name */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">اسم الغرفة</label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 font-bold focus:outline-none focus:border-amber-500 transition"
              placeholder="مثال: دوري أساطير العرب"
              required
            />
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">وضع اللعب</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  sounds.playTickSound();
                  setMode('classic');
                }}
                className={`p-4 rounded-2xl border text-right transition-all flex items-start gap-3 ${
                  mode === 'classic'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Zap className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-black text-base text-slate-100">الوضع الكلاسيكي</div>
                  <div className="text-xs text-slate-400 mt-0.5">5 لاعبين (سريع ومباشر)</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playTickSound();
                  setMode('promax');
                }}
                className={`p-4 rounded-2xl border text-right transition-all flex items-start gap-3 ${
                  mode === 'promax'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Shield className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-black text-base text-slate-100">وضع برو ماكس (Pro Max)</div>
                  <div className="text-xs text-slate-400 mt-0.5">11 لاعباً (تشكيلة كاملة)</div>
                </div>
              </button>
            </div>
          </div>

          {/* Room Type */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">نوع الغرفة</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType('public')}
                className={`p-3.5 rounded-xl border font-bold text-sm transition ${
                  type === 'public'
                    ? 'bg-slate-800 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                🌐 عامة (متاحة للجميع)
              </button>
              <button
                type="button"
                onClick={() => setType('private')}
                className={`p-3.5 rounded-xl border font-bold text-sm transition ${
                  type === 'private'
                    ? 'bg-slate-800 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                🔒 خاصة (برمز دعوة فقط)
              </button>
            </div>
          </div>

          {/* Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                ميزانية كل مدرب (€)
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 font-bold focus:outline-none focus:border-amber-500 transition"
              >
                <option value={50000000}>€50,000,000 (تحدي الميزانية)</option>
                <option value={100000000}>€100,000,000 (المعيار الرسمي)</option>
                <option value={150000000}>€150,000,000 (ميزانية ذهبية)</option>
                <option value={200000000}>€200,000,000 (مفتوحة)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                مدة المزاد لكل لاعب (ثواني)
              </label>
              <select
                value={auctionTime}
                onChange={(e) => setAuctionTime(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 font-bold focus:outline-none focus:border-amber-500 transition"
              >
                <option value={15}>15 ثانية (سريع جداً ⚡)</option>
                <option value={30}>30 ثانية (المعيار القياسي)</option>
                <option value={45}>45 ثانية (تكتيكي وهادئ)</option>
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 hover:scale-[1.02] transition"
            >
              تأكيد وإنشاء الغرفة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
