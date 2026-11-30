// Work, occasion, climate and budget adjust the advice.
import { t, type Tip } from './types';

export const OCCUPATIONS = {
  teacher: 'Teacher or lecturer',
  corporate: 'Office or corporate',
  clinician: 'Doctor, nurse or clinician',
  creative: 'Creative or media',
  student: 'Student',
  home: 'Home-maker or working from home',
  field: 'Sales or field work',
  other: 'Something else',
} as const;
export type Occupation = keyof typeof OCCUPATIONS;

export const OCCASIONS = {
  daily: 'Everyday', work: 'Work', festive: 'Festive & pujas', wedding: 'Weddings', party: 'Parties & dates',
} as const;
export type Occasion = keyof typeof OCCASIONS;

export const CLIMATES = {
  humid: 'Hot & humid (Chennai, Mumbai, Kolkata)',
  dry: 'Hot & dry (Delhi summer, Rajasthan)',
  moderate: 'Mild (Bengaluru, Pune)',
  cold: 'Cold (North India winter, hills)',
} as const;
export type Climate = keyof typeof CLIMATES;

export const BUDGETS = {
  low: 'Under ₹1,000', mid: '₹1,000–3,000', high: '₹3,000–7,000', premium: '₹7,000+',
} as const;
export type Budget = keyof typeof BUDGETS;
export const BUDGET_RANGE: Record<Budget, [number, number]> = { low: [0, 1000], mid: [1000, 3000], high: [3000, 7000], premium: [7000, 1e9] };

export type Wear = 'indian' | 'western' | 'both';

export function occupationTips(o: Occupation, styling: 'women' | 'men'): Tip[] {
  const w = styling === 'women';
  switch (o) {
    case 'teacher':
      return [
        t(w ? 'Breathable cotton or linen kurtas with ¾ sleeves, mid-calf length' : 'Cotton kurtas or shirts with chinos', 'You stand and move all day, often in front of a board'),
        t('Pockets, and fabrics that hide chalk dust and creases', 'Practical in a classroom'),
        t('Skip heavy embellishment and very deep necklines at work', 'Keeps the focus on you, not the outfit'),
      ];
    case 'corporate':
      return [
        t(w ? 'Shirt-collar or mandarin-collar kurtas, tailored trousers and blazers' : 'Structured shirts, chinos and an unlined blazer', 'Structure reads as polished'),
        t('Cotton-silk, crepe and linen blends', 'Look crisp all day'),
        t('Build around your palette\'s neutrals, with one colour from your best list', 'Easy mix-and-match'),
      ];
    case 'clinician':
      return [
        t('Fitted or ¾ sleeves, not bell or flared sleeves', 'Stay out of the way during patient care'),
        t('Washable cotton and blends', 'Frequent washing'),
        t('Closed, comfortable shoes', 'Long shifts on your feet'),
      ];
    case 'creative':
      return [t('Play with prints, handloom and statement silhouettes', 'Your workplace rewards personal style'), t('Mix Indian and Western pieces', 'Say an ikat kurta with jeans')];
    case 'student':
      return [t('A small capsule: 2 bottoms, 5 tops or kurtis in your best colours', 'Stretches a student budget'), t('Comfortable, washable fabrics', 'Long days, shared laundry')];
    case 'home':
      return [t('Soft cotton co-ord sets and easy kurtas', 'Comfort that still looks put together on video calls')];
    case 'field':
      return [t('Wrinkle-resistant, breathable fabrics', 'Long days out and about'), t('Darker bottoms and comfortable flats or loafers', 'Practical on the move')];
    default:
      return [];
  }
}

export function climateTips(c: Climate): Tip[] {
  switch (c) {
    case 'humid': return [t('Cotton, linen, mul, chanderi and khadi', 'Breathe in humidity'), t('Skip polyester, velvet and heavy georgette for day wear', 'Trap heat and sweat')];
    case 'dry': return [t('Loose cotton and linen layers, light colours by day', 'Stay cool in dry heat')];
    case 'cold': return [t('Wool, velvet, pashmina and layering with shawls or jackets', 'Warmth without bulk'), t('Your deeper palette colours shine in winter fabrics', 'Velvet and wool hold rich colour beautifully')];
    default: return [t('Most fabrics work. Layer a light jacket or shrug for evenings', 'Mild weather')];
  }
}

export function occasionTips(occ: Occasion[], styling: 'women' | 'men'): Tip[] {
  const out: Tip[] = [];
  if (occ.includes('festive')) out.push(t(styling === 'women' ? 'Silk and brocade kurta sets, or a light silk saree, in your jewel colours' : 'A silk kurta with a contrast Nehru jacket', 'Festive without being heavy'));
  if (occ.includes('wedding')) out.push(t(styling === 'women' ? 'A lehenga or saree in your deepest best colour, with metals from your palette' : 'A bandhgala or sherwani in your palette, with a contrast stole', 'Stand out in photos'));
  if (occ.includes('party')) out.push(t('One statement piece in your most vivid best colour', 'Draws attention to your face'));
  return out;
}
