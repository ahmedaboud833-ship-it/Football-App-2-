import { TacticalCard } from '../types';

export const TACTICAL_CARDS: TacticalCard[] = [
  {
    id: 'all_out_attack',
    title: 'All-Out Attack',
    arabicTitle: 'هجوم كاسح ⚡',
    description: 'اندفاع هجومي شامل لزيادة فرصة تسجيل الأهداف الصاروخية.',
    boostType: 'attack',
    attackBoost: 8,
    midfieldBoost: 2,
    defenseBoost: -2,
    icon: 'Flame',
    color: '#ef4444'
  },
  {
    id: 'iron_wall',
    title: 'The Iron Wall',
    arabicTitle: 'الجدار الفولاذي 🛡️',
    description: 'تأمين كامل لمنطقة الجزاء وتصديات خارقة لحرمان الخصم من التسجيل.',
    boostType: 'defense',
    attackBoost: 0,
    midfieldBoost: 2,
    defenseBoost: 8,
    icon: 'Shield',
    color: '#06b6d4'
  },
  {
    id: 'midfield_control',
    title: 'Midfield Domination',
    arabicTitle: 'سيطرة الوسط المطلقة 🎯',
    description: 'استحواذ خانق على منتصف الملعب وبناء هجمات منظمة ودقيقة.',
    boostType: 'midfield',
    attackBoost: 3,
    midfieldBoost: 8,
    defenseBoost: 3,
    icon: 'Zap',
    color: '#eab308'
  },
  {
    id: 'counter_attack',
    title: 'Lethal Counter',
    arabicTitle: 'المرتدة الخاطفة 🚀',
    description: 'استغلال تقدم الخصم لشن هجمات عكسية مرعبة تسفر عن انفرادات مباشرة.',
    boostType: 'counter',
    attackBoost: 7,
    midfieldBoost: 0,
    defenseBoost: 4,
    icon: 'ChevronsRight',
    color: '#8b5cf6'
  },
  {
    id: 'champions_luck',
    title: "Champion's Luck",
    arabicTitle: 'حظ الأبطال الخارق 🍀',
    description: 'توفيق غير عادي في الكرات الثابتة واللحظات الحرجة من المباراة.',
    boostType: 'luck',
    attackBoost: 4,
    midfieldBoost: 4,
    defenseBoost: 4,
    icon: 'Sparkles',
    color: '#10b981'
  }
];
