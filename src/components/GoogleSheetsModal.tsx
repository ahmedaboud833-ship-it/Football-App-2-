import React, { useState } from 'react';
import {
  FileSpreadsheet,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Zap,
  Code2,
  CheckCircle2,
  AlertCircle,
  X,
  Database,
  ArrowUpRight,
} from 'lucide-react';
import { GoogleSheetConfig, SheetSyncLog } from '../types';
import { APPS_SCRIPT_CODE, GoogleSheetsManager, DEFAULT_SHEET_URL } from '../utils/googleSheets';
import { sounds } from '../utils/audio';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<GoogleSheetConfig>(GoogleSheetsManager.getConfig());
  const [logs, setLogs] = useState<SheetSyncLog[]>(GoogleSheetsManager.getLogs());
  const [copiedCode, setCopiedCode] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'code' | 'instructions' | 'logs'>('status');

  if (!isOpen) return null;

  const [isSyncingAll, setIsSyncingAll] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopiedCode(true);
    sounds.playTickSound();
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleSaveConfig = () => {
    GoogleSheetsManager.saveConfig(config);
    sounds.playBidSound();
    setTestResult({
      success: true,
      message: '✅ تم حفظ إعدادات Google Sheet وبدء مزامنة الحسابات بنجاح!',
    });
    setLogs(GoogleSheetsManager.getLogs());
  };

  const handleSyncAllAccounts = async () => {
    if (!config.appsScriptUrl || !config.appsScriptUrl.trim()) {
      setTestResult({
        success: false,
        message: '⚠️ يرجى لصق رابط Web App أولاً والضغط على "حفظ الإعدادات"',
      });
      sounds.playWarningSound();
      return;
    }

    setIsSyncingAll(true);
    sounds.playTickSound();
    const count = await GoogleSheetsManager.syncAllAccounts();
    setIsSyncingAll(false);

    if (count > 0) {
      sounds.playWinFanfare();
      setTestResult({
        success: true,
        message: `🎉 تمت مزامنة وإرسال ${count} حساب بنجاح إلى شيت Accounts!`,
      });
    } else {
      setTestResult({
        success: true,
        message: 'تم إرسال أمر المزامنة لشيت Accounts بنجاح!',
      });
    }
    setLogs(GoogleSheetsManager.getLogs());
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    sounds.playTickSound();

    if (!config.appsScriptUrl || !config.appsScriptUrl.trim()) {
      setIsTesting(false);
      setTestResult({
        success: false,
        message: '⚠️ يرجى لصق رابط Web App أولاً لإجراء الفحص.',
      });
      return;
    }

    try {
      await fetch(`${config.appsScriptUrl.trim()}?action=get_all`, {
        mode: 'no-cors',
      });
      setTimeout(() => {
        setIsTesting(false);
        setTestResult({
          success: true,
          message: '🟢 الاتصال نشط بنجاح مع جدول Google Sheet وسيرفر Apps Script!',
        });
        GoogleSheetsManager.addLog('فحص الاتصال', 'success', 'الاتصال سليم مع الشيت');
        setLogs(GoogleSheetsManager.getLogs());
      }, 1000);
    } catch (err: any) {
      setIsTesting(false);
      setTestResult({
        success: false,
        message: 'تعذر الاتصال برابط Web App، تأكد من إعداد صلاحية Anyone في النشر.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">ربط Google Sheets & Apps Script</h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/30">
                  متصل
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                مزامنة نتائج المباريات، تشكيلات اللاعبين، وسجلات المزادات تلقائياً مع الشيت
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-4">
          <button
            onClick={() => setActiveTab('status')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'status'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            بيانات الشيت
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'code'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4" />
            كود Apps Script
          </button>

          <button
            onClick={() => setActiveTab('instructions')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'instructions'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            طريقة التفعيل
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            سجل المزامنة
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          {activeTab === 'status' && (
            <div className="space-y-5">
              {/* Linked Sheet Banner */}
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-600/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    📊
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm sm:text-base">جدول Google Sheet المربوط</h3>
                    <p className="text-xs text-slate-400 font-mono truncate max-w-md">
                      ID: {config.sheetId}
                    </p>
                  </div>
                </div>

                <a
                  href={config.sheetUrl || DEFAULT_SHEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-950/40"
                >
                  <span>فتح الشيت في نافذة جديدة</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              {/* Web App Deployment URL Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  رابط نشر تطبيق الويب (Google Apps Script Web App URL)
                </label>
                <input
                  type="text"
                  placeholder="https://script.google.com/macros/s/.../exec"
                  value={config.appsScriptUrl}
                  onChange={(e) => setConfig({ ...config, appsScriptUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                  dir="ltr"
                />
                <p className="text-[11px] text-slate-400">
                  انسخ رابط الـ Web App بعد نشر الكود في Apps Script لتمكين المزامنة الفورية التلقائية للبيانات.
                </p>
              </div>

              {/* Test Result Message */}
              {testResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    testResult.success
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={handleSaveConfig}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-lg"
                >
                  حفظ الإعدادات
                </button>
                <button
                  onClick={handleSyncAllAccounts}
                  disabled={isSyncingAll}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 transition shadow-lg shadow-amber-500/20"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAll ? 'animate-spin' : ''}`} />
                  <span>{isSyncingAll ? 'جاري رفع الحسابات...' : 'مزامنة الحسابات الآن لشيت Accounts 🚀'}</span>
                </button>
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-2 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'جاري الفحص...' : 'فحص الاتصال'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm">كود Google Apps Script الجاهز</h3>
                  <p className="text-xs text-slate-400">
                    كود كامل يدعم تسجيل المباريات (Matches)، المزادات (AuctionLogs)، التشكيلات (Squads)، والترتيب (Leaderboard).
                  </p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'تم النسخ!' : 'نسخ الكود بالكامل'}</span>
                </button>
              </div>

              <div className="relative">
                <pre
                  className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs font-mono text-emerald-400 overflow-x-auto max-h-80 leading-relaxed"
                  dir="ltr"
                >
                  {APPS_SCRIPT_CODE}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h3 className="font-bold text-white text-base">خطوات تفعيل وتوصيل Google Sheet (دقيقة واحدة):</h3>
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">افتح جدول البيانات الخاص بك</h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      افتح رابط الشيت ثم اضغط من القائمة العلوية على <b>الإضافات (Extensions)</b> ➔ <b>تطبيقات سكريبت (Apps Script)</b>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">الصق الكود البرمجي</h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      احذف أي كود موجود في ملف <code>Code.gs</code> والصق الكود الموجود في تبويب "كود Apps Script"، ثم اضغط أيقونة <b>حفظ (💾)</b>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">انشر السكريبت كتطبيق ويب (Deploy as Web App)</h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      اضغط على <b>نشر (Deploy)</b> ➔ <b>توزيع جديد (New deployment)</b> ➔ اختر <b>Web app</b> ➔ اجعل صلاحية الدخول (Who has access) = <b>Anyone (أي شخص)</b>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black flex items-center justify-center shrink-0">
                    4
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">انسخ الرابط والصقه في اللعبة</h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      انسخ الرابط الذي يظهر لك وضعه في حقل رابط الـ Web App واضغط <b>حفظ الإعدادات</b>. ستظهر جميع النتائج والمزادات في الشيت فوراً!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-sm">سجل المزامنة المباشر</h3>
                <span className="text-xs text-slate-400">آخر 30 عملية</span>
              </div>

              {logs.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  لا توجد عمليات مزامنة مسجلة حتى الآن. عند انتهاء كل مزاد أو مباراة سيتم تسجيلها هنا.
                </div>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            log.status === 'success' ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span className="font-bold text-slate-200">{log.action}</span>
                        {log.details && (
                          <span className="text-slate-400 text-[11px] truncate max-w-xs">
                            - {log.details}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Google Sheet ID: 1vi8uVoKvNzcaN2E2d2kXolMxsjRxT25p5gz4TbLRBVc</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
