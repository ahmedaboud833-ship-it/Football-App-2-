import { UserProfile } from '../types';
import { GoogleSheetsManager } from './googleSheets';

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  password?: string;
  avatar: string;
  clubName: string;
  createdAt: string;
  level: number;
  xp: number;
  coins: number;
  budget: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  trophies: number;
  achievements: string[];
}

const STORAGE_ACCOUNTS_KEY = 'fa_registered_accounts_v3';
const STORAGE_SESSION_KEY = 'fa_current_user_session_v3';

export class AuthManager {
  // Get all registered accounts
  static getAccounts(): UserAccount[] {
    try {
      const data = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Failed to load accounts', e);
    }
    return [];
  }

  // Save accounts list
  static saveAccounts(accounts: UserAccount[]): void {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.error('Failed to save accounts', e);
    }
  }

  // Get currently logged-in user
  static getCurrentUser(): UserAccount | null {
    try {
      const data = localStorage.getItem(STORAGE_SESSION_KEY);
      if (data) {
        const user = JSON.parse(data);
        if (user && user.id && user.username) {
          return user;
        }
      }
    } catch (e) {
      console.error('Failed to load current session', e);
    }
    return null;
  }

  // Register a new account
  static register(params: {
    username: string;
    email: string;
    password: string;
    avatar?: string;
    clubName?: string;
  }): { success: boolean; message: string; user?: UserAccount } {
    const username = params.username.trim();
    const email = params.email.trim().toLowerCase();
    const password = params.password.trim();
    const avatar = params.avatar || '⚽';
    const clubName = (params.clubName || `${username} FC`).trim();

    // Validation
    if (!username || username.length < 2) {
      return { success: false, message: 'اسم المدرب يجب أن يكون حرفين على الأقل!' };
    }
    if (!email || !email.includes('@') || !email.includes('.')) {
      return { success: false, message: 'يرجى إدخال بريد إلكتروني صحيح!' };
    }
    if (!password || password.length < 3) {
      return { success: false, message: 'كلمة المرور يجب أن تكون 3 أحرف أو أرقام على الأقل!' };
    }

    const accounts = this.getAccounts();

    // Check if email or username already exists
    const emailExists = accounts.some((a) => a.email.toLowerCase() === email);
    if (emailExists) {
      return { success: false, message: 'البريد الإلكتروني مسجل مسبقاً! يرجى تسجيل الدخول.' };
    }

    const usernameExists = accounts.some(
      (a) => a.username.toLowerCase() === username.toLowerCase()
    );
    if (usernameExists) {
      return { success: false, message: 'اسم المدرب مستخدم بالفعل! اختر اسماً آخر مميزاً.' };
    }

    const newUser: UserAccount = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      username,
      email,
      password,
      avatar,
      clubName,
      createdAt: new Date().toLocaleDateString('ar-EG'),
      level: 1,
      xp: 250,
      coins: 25000,
      budget: 100000000,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      trophies: 0,
      achievements: ['الانضمام للساحة ⚽', 'ميزانية البداية 💰'],
    };

    accounts.push(newUser);
    this.saveAccounts(accounts);
    this.setCurrentUser(newUser);

    // Sync to Google Sheets if connected
    try {
      GoogleSheetsManager.syncUser(newUser);
    } catch (e) {}

    return {
      success: true,
      message: `تم إنشاء حسابك بنجاح! مرحباً بك يا كابتن ${username} 🎉`,
      user: newUser,
    };
  }

  // Log in to existing account
  static login(identifier: string, password: string): { success: boolean; message: string; user?: UserAccount } {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanId) {
      return { success: false, message: 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني!' };
    }
    if (!cleanPass) {
      return { success: false, message: 'يرجى إدخال كلمة المرور!' };
    }

    const accounts = this.getAccounts();
    const account = accounts.find(
      (a) =>
        (a.email.toLowerCase() === cleanId || a.username.toLowerCase() === cleanId) &&
        (a.password === cleanPass || !a.password)
    );

    if (!account) {
      return {
        success: false,
        message: 'بيانات الدخول غير صحيحة! تأكد من اسم المستخدم وكلمة المرور.',
      };
    }

    this.setCurrentUser(account);

    return {
      success: true,
      message: `أهلاً بعودتك يا كابتن ${account.username}! ⚽`,
      user: account,
    };
  }

  // Set active session
  static setCurrentUser(user: UserAccount): void {
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    } catch (e) {}
  }

  // Log out
  static logout(): void {
    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    } catch (e) {}
  }

  // Update user stats after matches or auctions
  static updateUserProfile(updates: Partial<UserAccount>): UserAccount | null {
    const current = this.getCurrentUser();
    if (!current) return null;

    const updated: UserAccount = {
      ...current,
      ...updates,
    };

    this.setCurrentUser(updated);

    // Update in accounts array
    const accounts = this.getAccounts();
    const idx = accounts.findIndex((a) => a.id === current.id);
    if (idx !== -1) {
      accounts[idx] = updated;
      this.saveAccounts(accounts);
    }

    // Sync to Google Sheets
    try {
      GoogleSheetsManager.syncUser(updated);
    } catch (e) {}

    return updated;
  }

  // Convert UserAccount to UserProfile
  static toUserProfile(account: UserAccount): UserProfile {
    return {
      username: account.username,
      email: account.email,
      avatar: account.avatar,
      isGuest: false,
      level: account.level,
      xp: account.xp,
      coins: account.coins,
      matchesPlayed: account.matchesPlayed,
      wins: account.wins,
      draws: account.draws,
      losses: account.losses,
      trophies: account.trophies,
      achievements: account.achievements,
    };
  }
}
