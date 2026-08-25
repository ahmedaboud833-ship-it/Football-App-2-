import { Coach } from '../types';

export const COACHES: Coach[] = [
  {
    id: 'guardiola',
    name: 'Pep Guardiola',
    arabicName: 'بيب غوارديولا',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Pep_2017_%28cropped%29.jpg/440px-Pep_2017_%28cropped%29.jpg',
    attackBonus: 6,
    midfieldBonus: 8,
    defenseBonus: 3,
    specialAbility: 'تيكي تاكا والاستحواذ المطلق (+8 وسط)',
    description: 'يمنح الفريق سيطرة خيالية على وسط الملعب وهجمات متقنة عبر التمريرات القصيرة.'
  },
  {
    id: 'ancelotti',
    name: 'Carlo Ancelotti',
    arabicName: 'كارلو أنشيلوتي',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Carlo_Ancelotti_2016.jpg/440px-Carlo_Ancelotti_2016.jpg',
    attackBonus: 5,
    midfieldBonus: 5,
    defenseBonus: 7,
    specialAbility: 'شخصية البطل والريمونتادا الحتمية (+7 دفاع وحسم)',
    description: 'توازن دفاعي وهجومي مع ثقة أسطورية تقلب الموازين في اللحظات الحاسمة.'
  },
  {
    id: 'zidane',
    name: 'Zinedine Zidane',
    arabicName: 'زين الدين زيدان',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg/440px-Zinedine_Zidane_by_Tasnim_03.jpg',
    attackBonus: 6,
    midfieldBonus: 6,
    defenseBonus: 6,
    specialAbility: 'سحر دوري الأبطال (+5 لكل الخطوط)',
    description: 'مدرب البطولات الكبرى، يمنح تناغماً متكاملاً بين كل خطوط التشكيلة.'
  },
  {
    id: 'klopp',
    name: 'Jürgen Klopp',
    arabicName: 'يورغن كلوب',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/J%C3%BCrgen_Klopp%2C_Liverpool_vs._Chelsea%2C_2019-09-22_%2802%29.jpg/440px-J%C3%BCrgen_Klopp%2C_Liverpool_vs._Chelsea%2C_2019-09-22_%2802%29.jpg',
    attackBonus: 8,
    midfieldBonus: 4,
    defenseBonus: 4,
    specialAbility: 'الضغط العكسي الخانق (Gegenpressing) (+8 هجوم)',
    description: 'كثافة هجومية نارية وسرعة افتكاك الكرة في مناطق الخصم لتسجيل الأهداف.'
  },
  {
    id: 'jesus',
    name: 'Jorge Jesus',
    arabicName: 'جورجي جيسوس',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Jorge_Jesus_2019.jpg/440px-Jorge_Jesus_2019.jpg',
    attackBonus: 7,
    midfieldBonus: 5,
    defenseBonus: 5,
    specialAbility: 'سلسلة الانتصارات التاريخية (+7 هجوم)',
    description: 'عقلية هجومية كاسحة واستمرارية فتاكة في هز الشباك.'
  }
];
