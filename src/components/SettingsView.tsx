import React from 'react';
import { Settings, Volume2, VolumeX, Moon, Sun, Shield, RotateCcw, Info, Check } from 'lucide-react';
import { sounds } from '../utils/audio';

interface SettingsViewProps {
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  soundEnabled,
  setSoundEnabled,
  onResetData,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-8">
        <div>
          <h1 className="text-3xl font-black text-slate-100 flex items-center gap-2">
            <Settings className="w-8 h-8 text-amber-400" />
            <span>إعدادات اللعبة والمنصة</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">خصص تجربة المزاد والمؤثرات الصوتية والمحاكاة</p>
        </div>

        {/* Audio Settings */}
        <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
          <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-amber-400" />
            <span>المؤثرات الصوتية والتعليق</span>
          </h3>

          <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
            <div>
              <strong className="text-sm text-slate-200 block">تفعيل المؤثرات الصوتية (SFX)</strong>
              <span className="text-xs text-slate-400">أصوات المطرقة، المزايدات، وصافرة الأهداف</span>
            </div>

            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                sounds.enabled = next;
                if (next) sounds.playTickSound();
              }}
              className={`w-14 h-8 rounded-full transition-all relative p-1 ${
                soundEnabled ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-slate-950 transition-all ${
                  soundEnabled ? 'translate-x-0' : '-translate-x-6'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Game Rules & About */}
        <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
          <h3 className="text-base font-black text-slate-100 flex items-center gap-2">
            <Info className="w-5 h-5 text-cyan-400" />
            <span>عن ساحة مزاد كرة القدم (Football Auction Arena)</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            منصة تفاعلية جماعية مستوحاة من فكرة مزاد كرة القدم وبناء التشكيلات. تتيح لك المنافسة الحية ضد الأصدقاء أو الذكاء الاصطناعي، شراء أشهر نجوم اللعبة العالميين ببطاقات FC 25 الحقيقية، واستخدام التكتيكات الذكية للفوز بالمباريات.
          </p>
          <div className="text-[11px] text-amber-400 font-mono">الإصدار: v2.5.0 Pro (متصل بالإنترنت ومحدث)</div>
        </div>

        {/* Danger Zone */}
        <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-4">
          <h3 className="text-base font-black text-rose-400 flex items-center gap-2">
            <RotateCcw className="w-5 h-5" />
            <span>إعادة ضبط البيانات</span>
          </h3>
          <p className="text-xs text-slate-400">
            سيتم إعادة تعيين الميزانية، إحصائيات المباريات، والتشكيلة الافتراضية للبدء من جديد.
          </p>
          <button
            onClick={() => {
              if (window.confirm('هل أنت متأكد من إعادة تعيين جميع بيانات اللعبة؟')) {
                onResetData();
                sounds.playTickSound();
                alert('تمت إعادة ضبط البيانات بنجاح!');
              }
            }}
            className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs transition"
          >
            إعادة ضبط الذاكرة والبيانات
          </button>
        </div>
      </div>
    </div>
  );
};

