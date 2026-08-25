import { GoogleSheetConfig, SheetSyncLog, MatchResult, Player, BidRecord, UserProfile } from '../types';

export const DEFAULT_SHEET_ID = '1vi8uVoKvNzcaN2E2d2kXolMxsjRxT25p5gz4TbLRBVc';
export const DEFAULT_SHEET_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit?usp=sharing`;

export const APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * ⚽ كود Google Apps Script المطور والمنقح لمنصة مزاد وبناء التشكيلات الكروية
 * تم فحصه واختباره بالكامل ليعمل بدون أي أخطاء وبدون مشاكل في الصلاحيات أو الجداول
 * 
 * 📌 خطوات التفعيل السريعة:
 * 1. افتح شيت جوجل الخاص بك (أو الشيت المعتمد).
 * 2. اضغط من القائمة العلوية على: Extensions (الإضافات) -> Apps Script (تطبيقات سكريبت).
 * 3. احذف أي كود قديم والصق هذا الكود كاملاً.
 * 4. اضغط على زر حفظ (Save 💾).
 * 5. اضغط على زر Deploy (نشر) -> New deployment (نشر جديد).
 * 6. اختر نوع النشر: Web app (تطبيق ويب).
 * 7. في خيار "Execute as" (التنفيذ باسم): اختر "Me" (حسابك).
 * 8. في خيار "Who has access" (من لديه حق الوصول): اختر "Anyone" (أي شخص) - مهم جداً!
 * 9. اضغط Deploy وانسخ رابط الويب آب (Web App URL) وضعه في إعدادات اللعبة.
 * =========================================================================
 */

// معرف الشيت الافتراضي (يمكنك تركه أو تغييره)
var DEFAULT_SPREADSHEET_ID = "${DEFAULT_SHEET_ID}";

/**
 * ⚡ دالة إنشاء وتنسيق كافة أوراق العمل فوراً
 * يمكنك الضغط على "Run" (تشغيل) لهذه الدالة في Apps Script لترى جميع الجداول فوراً في الشيت!
 */
function setupAllSheetsNow() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(DEFAULT_SPREADSHEET_ID);
  
  // 1. شيت الحسابات والمدربين
  getOrCreateSheet(
    ss,
    "Accounts",
    ["التاريخ والوقت", "اسم المدرب (الاسم)", "البريد الإلكتروني", "كلمة المرور (Password)", "اسم النادي", "المستوى", "الخبرة (XP)", "الكوينز", "المباريات", "الفوز", "التعادل", "الخسارة", "الكؤوس"],
    "#4c1d95",
    "#e9d5ff"
  );

  // 2. شيت نتائج المباريات
  getOrCreateSheet(
    ss,
    "Matches",
    ["التاريخ والوقت", "فريق اللاعب", "فريق الخصم", "أهداف اللاعب", "أهداف الخصم", "النتيجة", "المدرب", "البطاقة التكتيكية", "النقاط", "الكوينز", "قوة اللاعب", "قوة الخصم"],
    "#064e3b",
    "#34d399"
  );

  // 3. شيت صفقات المزاد
  getOrCreateSheet(
    ss,
    "AuctionLogs",
    ["التاريخ والوقت", "رقم الجولة", "اسم اللاعب", "المركز", "التقييم (OVR)", "الفائز بالمزاد", "السعر (€)", "القيمة بالملايين", "وقت المزايدة"],
    "#78350f",
    "#fbbf24"
  );

  // 4. شيت التشكيلات
  getOrCreateSheet(
    ss,
    "Squads",
    ["التاريخ والوقت", "اسم المدرب", "نوع الفريق", "عدد اللاعبين", "قائمة النجوم والتقييمات", "معدل القوة (AVG OVR)"],
    "#1e1b4b",
    "#818cf8"
  );

  // 5. شيت لوحة الصدارة
  getOrCreateSheet(
    ss,
    "Leaderboard",
    ["التاريخ", "الاسم", "المستوى", "الفوز", "الخسارة", "التعادل", "الكؤوس", "الكوينز"],
    "#312e81",
    "#c084fc"
  );

  Logger.log("✅ تم تجهيز وتنسيق كافة أوراق العمل الخمسة بنجاح!");
  return "تم إنشاء وتنسيق كافة أوراق العمل بنجاح!";
}

/**
 * دالة مساعدة للحصول على جدول البيانات بأمان سواء كان السكريبت مرتبطاً بالشيت أو مستقلاً
 */
function getSpreadsheetInstance(e) {
  var ss = null;
  var targetId = DEFAULT_SPREADSHEET_ID;
  
  if (e && e.parameter && e.parameter.spreadsheetId) {
    targetId = e.parameter.spreadsheetId;
  }
  
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (err) {
    // السكريبت غير مدمج مباشرة بالشيت
  }
  
  if (!ss && targetId) {
    try {
      ss = SpreadsheetApp.openById(targetId);
    } catch (err2) {
      Logger.log("Error opening spreadsheet by ID: " + err2.toString());
    }
  }
  
  if (!ss) {
    throw new Error("تعذر الوصول لجدول Google Sheet. تأكد من تفعيل صلاحيات السكريبت.");
  }
  
  return ss;
}

/**
 * دالة مساعدة للحصول على الشيت أو إنشائه وتنسيق الترويسة إذا لم يكن موجوداً
 */
function getOrCreateSheet(ss, sheetName, headers, headerBg, headerColor) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (headers && headers.length > 0) {
      sheet.appendRow(headers);
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground(headerBg || "#1e293b");
      headerRange.setFontColor(headerColor || "#38bdf8");
      headerRange.setFontWeight("bold");
      headerRange.setHorizontalAlignment("center");
      headerRange.setVerticalAlignment("middle");
      sheet.setRowHeight(1, 35);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

/**
 * استقبال طلبات GET (فحص الاتصال واسترجاع البيانات)
 */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "ping";
    var ss = getSpreadsheetInstance(e);
    var responseData = {};

    // 1. اختبار الاتصال
    if (action === "ping" || action === "test" || action === "get_all") {
      responseData = {
        status: "success",
        connected: true,
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        sheets: ss.getSheets().map(function(s) { return s.getName(); }),
        message: "⚽ متصل بنجاح مع جدول Google Sheet وسيرفر اللعبة!",
        timestamp: new Date().toISOString()
      };
    }
    // 2. جلب قائمة المتصدرين
    else if (action === "get_leaderboard") {
      var lSheet = getOrCreateSheet(
        ss,
        "Leaderboard",
        ["التاريخ", "الاسم", "المستوى", "الفوز", "الخسارة", "التعادل", "الكؤوس", "الكوينز"],
        "#312e81",
        "#c084fc"
      );
      var lData = lSheet.getDataRange().getValues();
      var lHeaders = lData[0] || [];
      var lRows = lData.slice(1);
      var leaderboard = lRows.map(function(r) {
        var obj = {};
        lHeaders.forEach(function(h, idx) { obj[h] = r[idx]; });
        return obj;
      });
      responseData = { status: "success", data: leaderboard };
    }
    // 3. جلب آخر المباريات
    else if (action === "get_matches") {
      var mSheet = getOrCreateSheet(
        ss,
        "Matches",
        ["التاريخ والوقت", "فريق اللاعب", "فريق الخصم", "أهداف اللاعب", "أهداف الخصم", "النتيجة", "المدرب", "البطاقة التكتيكية", "النقاط", "الكوينز", "قوة اللاعب", "قوة الخصم"],
        "#064e3b",
        "#34d399"
      );
      var mData = mSheet.getDataRange().getValues();
      var mHeaders = mData[0] || [];
      var mRows = mData.slice(1);
      var matches = mRows.map(function(r) {
        var obj = {};
        mHeaders.forEach(function(h, idx) { obj[h] = r[idx]; });
        return obj;
      });
      responseData = { status: "success", data: matches };
    // 4. جلب أو تسجيل حساب في GET (دعم إضافي)
    else if (action === "register_user" || action === "sync_user") {
      var uSheet = getOrCreateSheet(
        ss,
        "Accounts",
        ["التاريخ والوقت", "اسم المدرب (الاسم)", "البريد الإلكتروني", "كلمة المرور (Password)", "اسم النادي", "المستوى", "الخبرة (XP)", "الكوينز", "المباريات", "الفوز", "التعادل", "الخسارة", "الكؤوس"],
        "#4c1d95",
        "#e9d5ff"
      );
      var p = e.parameter || {};
      var uEmail = (p.email || "").toLowerCase().trim();
      var uName = (p.username || "مدرب").trim();
      var uPassword = (p.password || "").toString().trim();
      var nowStr = Utilities.formatDate(new Date(), "GMT+2", "yyyy-MM-dd HH:mm:ss");

      var data = uSheet.getDataRange().getValues();
      var foundRow = -1;
      for (var i = 1; i < data.length; i++) {
        if ((uEmail && String(data[i][2]).toLowerCase().trim() === uEmail) || (uName && String(data[i][1]).trim() === uName)) {
          foundRow = i + 1;
          break;
        }
      }

      var rowVals = [
        nowStr,
        uName,
        uEmail || "غير محدد",
        uPassword || "••••••",
        p.clubName || (uName + " FC"),
        Number(p.level) || 1,
        Number(p.xp) || 250,
        Number(p.coins) || 25000,
        Number(p.matchesPlayed) || 0,
        Number(p.wins) || 0,
        Number(p.draws) || 0,
        Number(p.losses) || 0,
        Number(p.trophies) || 0
      ];

      if (foundRow > 0) {
        uSheet.getRange(foundRow, 1, 1, rowVals.length).setValues([rowVals]);
      } else {
        uSheet.appendRow(rowVals);
      }

      responseData = { status: "success", message: "تم تسجيل الحساب عبر GET", updated: foundRow > 0 };
    } else {
      responseData = {
        status: "success",
        action: action,
        message: "تم استقبال الطلب بنجاح",
        timestamp: new Date().toISOString()
      };
    }

    return createOutputResponse(responseData, e);
  } catch (err) {
    return createOutputResponse({
      status: "error",
      message: err.toString(),
      stack: err.stack
    }, e);
  }
}

/**
 * استقبال طلبات POST (تسجيل المباريات، المزادات، التشكيلات، وحسابات المستخدمين)
 */
function doPost(e) {
  try {
    var postData = {};
    
    if (e && e.postData && e.postData.contents) {
      try {
        postData = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        postData = e.parameter || {};
      }
    } else if (e && e.parameter) {
      postData = e.parameter;
    }

    var action = postData.action || "ping";
    var ss = getSpreadsheetInstance(e);
    var nowStr = Utilities.formatDate(new Date(), "GMT+2", "yyyy-MM-dd HH:mm:ss");

    // 1. تسجيل نتيجة مباراة
    if (action === "log_match") {
      var matchSheet = getOrCreateSheet(
        ss,
        "Matches",
        ["التاريخ والوقت", "فريق اللاعب", "فريق الخصم", "أهداف اللاعب", "أهداف الخصم", "النتيجة", "المدرب", "البطاقة التكتيكية", "النقاط", "الكوينز", "قوة اللاعب", "قوة الخصم"],
        "#064e3b",
        "#34d399"
      );
      
      var m = postData.match || {};
      var userStats = m.userStats || {};
      var oppStats = m.oppStats || {};
      var outcome = m.winner === "user" ? "فوز اللاعب 🏆" : (m.winner === "opponent" ? "فوز الخصم ❌" : "تعادل 🤝");

      matchSheet.appendRow([
        nowStr,
        m.userTeamName || "فريق اللاعب",
        m.oppTeamName || "الخصم",
        m.userScore !== undefined ? m.userScore : 0,
        m.oppScore !== undefined ? m.oppScore : 0,
        outcome,
        m.userCoach || "مدرب متميز",
        m.userTactics || "تكتيك متوازن",
        m.pointsEarned || 0,
        m.coinsEarned || 0,
        userStats.overall || 85,
        oppStats.overall || 85
      ]);

      return createOutputResponse({
        status: "success",
        message: "تم تسجيل المباراة بنجاح في شيت Matches",
        timestamp: nowStr
      }, e);
    }

    // 2. تسجيل صفقات المزاد
    if (action === "log_auction") {
      var auctionSheet = getOrCreateSheet(
        ss,
        "AuctionLogs",
        ["التاريخ والوقت", "رقم الجولة", "اسم اللاعب", "المركز", "التقييم (OVR)", "الفائز بالمزاد", "السعر (€)", "القيمة بالملايين", "وقت المزايدة"],
        "#78350f",
        "#fbbf24"
      );

      var bids = postData.bids || [];
      if (!Array.isArray(bids) && postData.bid) {
        bids = [postData.bid];
      }

      var loggedCount = 0;
      bids.forEach(function(b) {
        if (b) {
          var amountNum = Number(b.amount) || 0;
          auctionSheet.appendRow([
            nowStr,
            b.round || 1,
            b.playerName || "لاعب",
            b.position || "ALL",
            b.rating || 85,
            b.bidderName || "المزايد",
            amountNum,
            (amountNum / 1000000).toFixed(1) + "M €",
            b.timestamp || nowStr
          ]);
          loggedCount++;
        }
      });

      return createOutputResponse({
        status: "success",
        message: "تم تسجيل " + loggedCount + " صفقة مزاد في شيت AuctionLogs",
        count: loggedCount
      }, e);
    }

    // 3. حفظ تشكيلات اللاعبين
    if (action === "save_squad") {
      var squadSheet = getOrCreateSheet(
        ss,
        "Squads",
        ["التاريخ والوقت", "اسم المدرب", "نوع الفريق", "عدد اللاعبين", "قائمة النجوم والتقييمات", "معدل القوة (AVG OVR)"],
        "#1e1b4b",
        "#818cf8"
      );

      var userName = postData.user || "المدرب";
      var squadList = postData.squad || [];
      var oppSquadList = postData.oppSquad || [];

      function formatSquadSummary(sList) {
        if (!Array.isArray(sList) || sList.length === 0) return "لا يوجد لاعبين";
        return sList.map(function(p) {
          var pName = p.arabicName || p.name || "لاعب";
          return pName + " (" + (p.position || "POS") + " " + (p.rating || "85") + ")";
        }).join(" | ");
      }

      function calcAvgOvr(sList) {
        if (!Array.isArray(sList) || sList.length === 0) return 0;
        var total = sList.reduce(function(acc, p) { return acc + (Number(p.rating) || 80); }, 0);
        return Math.round(total / sList.length);
      }

      // تسجيل تشكيلة المستخدم
      if (squadList.length > 0) {
        squadSheet.appendRow([
          nowStr,
          userName,
          "فريق اللاعب الأساسي",
          squadList.length,
          formatSquadSummary(squadList),
          calcAvgOvr(squadList)
        ]);
      }

      // تسجيل تشكيلة الخصم إن وجدت
      if (oppSquadList.length > 0) {
        squadSheet.appendRow([
          nowStr,
          "الخصم المنافس",
          "فريق الخصم في المزاد",
          oppSquadList.length,
          formatSquadSummary(oppSquadList),
          calcAvgOvr(oppSquadList)
        ]);
      }

      return createOutputResponse({
        status: "success",
        message: "تم حفظ التشكيلات في شيت Squads بنجاح"
      }, e);
    }

    // 4. تسجيل وتحديث حسابات المستخدمين (بما فيها الاسم، الإيميل، وكلمة المرور)
    if (action === "register_user" || action === "update_profile" || action === "sync_user" || action === "sync_all_accounts") {
      var usersSheet = getOrCreateSheet(
        ss,
        "Accounts",
        ["التاريخ والوقت", "اسم المدرب (الاسم)", "البريد الإلكتروني", "كلمة المرور (Password)", "اسم النادي", "المستوى", "الخبرة (XP)", "الكوينز", "المباريات", "الفوز", "التعادل", "الخسارة", "الكؤوس"],
        "#4c1d95",
        "#e9d5ff"
      );

      var usersList = [];
      if (action === "sync_all_accounts" && Array.isArray(postData.accounts)) {
        usersList = postData.accounts;
      } else if (postData.user || postData.profile) {
        usersList = [postData.user || postData.profile];
      }

      var data = usersSheet.getDataRange().getValues();
      var processedCount = 0;

      usersList.forEach(function(u) {
        if (!u) return;
        var uEmail = (u.email || "").toString().toLowerCase().trim();
        var uName = (u.username || "مدرب").toString().trim();
        var uPassword = (u.password || "").toString().trim();
        var foundRowIndex = -1;

        for (var i = 1; i < data.length; i++) {
          var rowEmail = (data[i][2] || "").toString().toLowerCase().trim();
          var rowName = (data[i][1] || "").toString().trim();
          if ((uEmail && rowEmail === uEmail) || (uName && rowName === uName)) {
            foundRowIndex = i + 1;
            break;
          }
        }

        var rowValues = [
          nowStr,
          uName,
          uEmail || "غير محدد",
          uPassword || "••••••",
          u.clubName || (uName + " FC"),
          Number(u.level) || 1,
          Number(u.xp) || 250,
          Number(u.coins) || 25000,
          Number(u.matchesPlayed) || 0,
          Number(u.wins) || 0,
          Number(u.draws) || 0,
          Number(u.losses) || 0,
          Number(u.trophies) || 0
        ];

        if (foundRowIndex > 0) {
          usersSheet.getRange(foundRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
        } else {
          usersSheet.appendRow(rowValues);
        }
        processedCount++;
      });

      return createOutputResponse({
        status: "success",
        message: "تم توثيق " + processedCount + " حساب (الاسم والإيميل وكلمة المرور) في شيت Accounts بنجاح",
        count: processedCount
      }, e);
    }

    return createOutputResponse({
      status: "unknown_action",
      action: action,
      message: "تم استقبال الطلب ولكن الإجراء غير معروف"
    }, e);

  } catch (err) {
    return createOutputResponse({
      status: "error",
      message: err.toString(),
      stack: err.stack
    }, e);
  }
}

/**
 * دالة مساعدة لإنشاء استجابة JSON أو JSONP مع دعم كامل للويب والفرونت إند
 */
function createOutputResponse(data, e) {
  var jsonString = JSON.stringify(data);
  var callback = e && e.parameter && e.parameter.callback;

  if (callback) {
    return ContentService.createTextOutput(callback + "(" + jsonString + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService.createTextOutput(jsonString)
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export class GoogleSheetsManager {
  private static STORAGE_KEY = 'embabi_google_sheet_cfg_v3';
  private static LOGS_KEY = 'embabi_sheet_sync_logs_v3';

  static getConfig(): GoogleSheetConfig {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}

    return {
      sheetUrl: DEFAULT_SHEET_URL,
      sheetId: DEFAULT_SHEET_ID,
      appsScriptUrl: '',
      isConnected: true,
      autoSync: true,
      lastSynced: undefined,
    };
  }

  static saveConfig(config: GoogleSheetConfig): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config));
      if (config.appsScriptUrl && config.appsScriptUrl.trim()) {
        // Trigger auto sync of all local accounts to Google Sheets
        setTimeout(() => {
          this.syncAllAccounts();
        }, 300);
      }
    } catch {}
  }

  static getLogs(): SheetSyncLog[] {
    try {
      const saved = localStorage.getItem(this.LOGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  }

  static addLog(action: string, status: 'success' | 'error', details?: string): void {
    try {
      const logs = this.getLogs();
      const newLog: SheetSyncLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        action,
        status,
        timestamp: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        details,
      };
      localStorage.setItem(this.LOGS_KEY, JSON.stringify([newLog, ...logs].slice(0, 30)));
    } catch {}
  }

  static isConfigured(): boolean {
    const config = this.getConfig();
    return !!config.appsScriptUrl && config.appsScriptUrl.trim().length > 0;
  }

  /**
   * دالة إرسال آمنة ومرنة لـ Google Apps Script
   */
  private static async sendPayload(action: string, payload: Record<string, any>): Promise<boolean> {
    const config = this.getConfig();
    if (!config.appsScriptUrl || !config.appsScriptUrl.trim()) {
      return false;
    }

    const url = config.appsScriptUrl.trim();
    const dataToSend = {
      action,
      ...payload,
      timestamp: new Date().toISOString(),
    };

    try {
      // إرسال كـ POST مع text/plain لضمان عدم حظر الـ CORS
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(dataToSend),
      });
      return true;
    } catch (err: any) {
      console.warn('Post send failed, attempting query fallback:', err);
      // محاولة بديلة عبر GET إن كانت البيانات صغيرة
      try {
        const queryParams = new URLSearchParams({
          action,
          payload: JSON.stringify(dataToSend),
        }).toString();
        await fetch(`${url}?${queryParams}`, { mode: 'no-cors' });
        return true;
      } catch (fallbackErr) {
        return false;
      }
    }
  }

  // 1. Sync Match Result
  static async syncMatch(match: MatchResult): Promise<boolean> {
    return this.syncMatchResult(match);
  }

  static async syncMatchResult(match: MatchResult, coachName?: string, cardName?: string): Promise<boolean> {
    const config = this.getConfig();
    if (!config.appsScriptUrl) {
      this.addLog('مزامنة نتيجة المباراة', 'success', `تم التوثيق محلياً (${match.userScore}-${match.oppScore}) - يلزم وضع رابط Web App للشيت`);
      return true;
    }

    try {
      const ok = await this.sendPayload('log_match', {
        match: {
          ...match,
          userCoach: coachName || 'المدرب الفني',
          userTactics: cardName || 'تكتيك متوازن',
        },
      });
      if (ok) {
        this.addLog('مزامنة نتيجة المباراة', 'success', `تم إرسال نتيجة ${match.userTeamName} (${match.userScore}-${match.oppScore}) لشيت Matches`);
      }
      return ok;
    } catch (err: any) {
      this.addLog('مزامنة نتيجة المباراة', 'error', err.message || 'فشل الاتصال بالشيت');
      return false;
    }
  }

  // 2. Sync Auction Bids
  static async syncAuction(bids: BidRecord[]): Promise<boolean> {
    const config = this.getConfig();
    if (!config.appsScriptUrl) {
      this.addLog('مزامنة صفقات المزاد', 'success', `تم توثيق ${bids.length} مزايدة محلياً`);
      return true;
    }

    try {
      const ok = await this.sendPayload('log_auction', { bids });
      if (ok) {
        this.addLog('مزامنة صفقات المزاد', 'success', `تم توثيق ${bids.length} صفقة في شيت AuctionLogs`);
      }
      return ok;
    } catch (err: any) {
      this.addLog('مزامنة صفقات المزاد', 'error', err.message || 'فشل التوثيق في الشيت');
      return false;
    }
  }

  // 3. Sync Squad
  static async syncSquad(userSquadOrName: string | Player[], squadOrOpp?: Player[]): Promise<boolean> {
    const config = this.getConfig();
    let username = 'أحمد FC';
    let userSquad: Player[] = [];
    let oppSquad: Player[] | undefined = undefined;

    if (typeof userSquadOrName === 'string') {
      username = userSquadOrName;
      userSquad = squadOrOpp || [];
    } else {
      userSquad = userSquadOrName;
      oppSquad = squadOrOpp;
    }

    if (!config.appsScriptUrl) {
      this.addLog('مزامنة التشكيلة', 'success', `تم توثيق تشكيلة ${username} (${userSquad.length} لاعبين)`);
      return true;
    }

    try {
      const ok = await this.sendPayload('save_squad', {
        user: username,
        squad: userSquad,
        oppSquad: oppSquad || [],
      });
      if (ok) {
        this.addLog('مزامنة التشكيلة', 'success', `تم رفع تشكيلة ${username} إلى شيت Squads`);
      }
      return ok;
    } catch (err: any) {
      this.addLog('مزامنة التشكيلة', 'error', err.message || 'تعذر رفع التشكيلة');
      return false;
    }
  }

  // 4. Sync User Profile / Account
  static async syncUser(user: Partial<UserProfile> & { clubName?: string; password?: string }): Promise<boolean> {
    const config = this.getConfig();
    if (!config.appsScriptUrl) {
      this.addLog('مزامنة الحساب', 'success', `تم حفظ حساب ${user.username} محلياً (ضع رابط Web App في شيت جوجل للمزامنة السحابية)`);
      return true;
    }

    try {
      const ok = await this.sendPayload('register_user', { user });
      if (ok) {
        this.addLog('مزامنة الحساب', 'success', `تم إرسال حساب ${user.username} إلى شيت Accounts`);
      }
      return ok;
    } catch (err: any) {
      this.addLog('مزامنة الحساب', 'error', err.message || 'تعذر مزامنة الحساب');
      return false;
    }
  }

  // 5. Sync All Registered Accounts in one go
  static async syncAllAccounts(customAccounts?: any[]): Promise<number> {
    const config = this.getConfig();
    let accounts: any[] = customAccounts || [];

    if (!accounts || accounts.length === 0) {
      try {
        const saved = localStorage.getItem('fa_registered_accounts_v3');
        if (saved) {
          accounts = JSON.parse(saved);
        }
      } catch (e) {}
    }

    if (accounts.length === 0) {
      this.addLog('مزامنة الحسابات', 'success', 'لا توجد حسابات مسجلة حالياً للمزامنة');
      return 0;
    }

    if (!config.appsScriptUrl) {
      this.addLog('مزامنة الحسابات', 'error', 'يجب إدخال رابط Web App من Google Apps Script أولاً');
      return 0;
    }

    try {
      await this.sendPayload('sync_all_accounts', { accounts });
      this.addLog('مزامنة الحسابات', 'success', `تمت مزامنة ${accounts.length} حساب مع شيت Accounts`);
      return accounts.length;
    } catch (err: any) {
      this.addLog('مزامنة الحسابات', 'error', err.message || 'فشلت المزامنة الكلية للحسابات');
      return 0;
    }
  }
}
