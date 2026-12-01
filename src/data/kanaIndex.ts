import {
  ExtendedRuleCard,
  ExtendedSoundItem,
  KanaCharacter,
  LessonDefinition,
} from '../types/kana';
import { HIRAGANA_CHARACTERS } from './hiragana';
import { KATAKANA_CHARACTERS } from './katakana';

export { HIRAGANA_CHARACTERS, KATAKANA_CHARACTERS };

export const ALL_CHARACTERS: KanaCharacter[] = [
  ...HIRAGANA_CHARACTERS,
  ...KATAKANA_CHARACTERS,
];

export const CHARACTER_MAP: Record<string, KanaCharacter> = Object.fromEntries(
  ALL_CHARACTERS.map((c) => [c.id, c])
);

export const HIRAGANA_ROWS: { id: string; title: string; ids: string[] }[] = [
  { id: 'a', title: 'صف الألف (a)', ids: ['h-a', 'h-i', 'h-u', 'h-e', 'h-o'] },
  { id: 'ka', title: 'صف الكاف (ka)', ids: ['h-ka', 'h-ki', 'h-ku', 'h-ke', 'h-ko'] },
  { id: 'sa', title: 'صف السين (sa)', ids: ['h-sa', 'h-shi', 'h-su', 'h-se', 'h-so'] },
  { id: 'ta', title: 'صف التاء (ta)', ids: ['h-ta', 'h-chi', 'h-tsu', 'h-te', 'h-to'] },
  { id: 'na', title: 'صف النون (na)', ids: ['h-na', 'h-ni', 'h-nu', 'h-ne', 'h-no'] },
  { id: 'ha', title: 'صف الهاء (ha)', ids: ['h-ha', 'h-hi', 'h-fu', 'h-he', 'h-ho'] },
  { id: 'ma', title: 'صف الميم (ma)', ids: ['h-ma', 'h-mi', 'h-mu', 'h-me', 'h-mo'] },
  { id: 'ya', title: 'صف الياء (ya)', ids: ['h-ya', 'h-yu', 'h-yo'] },
  { id: 'ra', title: 'صف الراء (ra)', ids: ['h-ra', 'h-ri', 'h-ru', 'h-re', 'h-ro'] },
  { id: 'wa', title: 'صف الواو والنون (wa / n)', ids: ['h-wa', 'h-wo', 'h-n'] },
];

export const KATAKANA_ROWS: { id: string; title: string; ids: string[] }[] = [
  { id: 'a', title: 'صف الألف (a)', ids: ['k-a', 'k-i', 'k-u', 'k-e', 'k-o'] },
  { id: 'ka', title: 'صف الكاف (ka)', ids: ['k-ka', 'k-ki', 'k-ku', 'k-ke', 'k-ko'] },
  { id: 'sa', title: 'صف السين (sa)', ids: ['k-sa', 'k-shi', 'k-su', 'k-se', 'k-so'] },
  { id: 'ta', title: 'صف التاء (ta)', ids: ['k-ta', 'k-chi', 'k-tsu', 'k-te', 'k-to'] },
  { id: 'na', title: 'صف النون (na)', ids: ['k-na', 'k-ni', 'k-nu', 'k-ne', 'k-no'] },
  { id: 'ha', title: 'صف الهاء (ha)', ids: ['k-ha', 'k-hi', 'k-fu', 'k-he', 'k-ho'] },
  { id: 'ma', title: 'صف الميم (ma)', ids: ['k-ma', 'k-mi', 'k-mu', 'k-me', 'k-mo'] },
  { id: 'ya', title: 'صف الياء (ya)', ids: ['k-ya', 'k-yu', 'k-yo'] },
  { id: 'ra', title: 'صف الراء (ra)', ids: ['k-ra', 'k-ri', 'k-ru', 'k-re', 'k-ro'] },
  { id: 'wa', title: 'صف الواو والنون (wa / n)', ids: ['k-wa', 'k-wo', 'k-n'] },
];

export const LESSONS: LessonDefinition[] = [
  {
    id: 1,
    script: 'hiragana',
    title: 'الدرس 1: الحروف الصوتية الأساسية',
    subtitle: 'あ · い · う · え · お',
    characterIds: ['h-a', 'h-i', 'h-u', 'h-e', 'h-o'],
  },
  {
    id: 2,
    script: 'hiragana',
    title: 'الدرس 2: مجموعة الكاف',
    subtitle: 'か · き · く · け · こ',
    characterIds: ['h-ka', 'h-ki', 'h-ku', 'h-ke', 'h-ko'],
  },
  {
    id: 3,
    script: 'hiragana',
    title: 'الدرس 3: مجموعة السين والشين',
    subtitle: 'さ · し · す · せ · そ',
    characterIds: ['h-sa', 'h-shi', 'h-su', 'h-se', 'h-so'],
  },
  {
    id: 4,
    script: 'hiragana',
    title: 'الدرس 4: مجموعة التاء',
    subtitle: 'た · ち · つ · て · と',
    characterIds: ['h-ta', 'h-chi', 'h-tsu', 'h-te', 'h-to'],
  },
  {
    id: 5,
    script: 'hiragana',
    title: 'الدرس 5: مجموعة النون',
    subtitle: 'な · に · ぬ · ね · の',
    characterIds: ['h-na', 'h-ni', 'h-nu', 'h-ne', 'h-no'],
  },
  {
    id: 6,
    script: 'hiragana',
    title: 'الدرس 6: مجموعة الهاء والفاء',
    subtitle: 'は · ひ · ふ · へ · ほ',
    characterIds: ['h-ha', 'h-hi', 'h-fu', 'h-he', 'h-ho'],
  },
  {
    id: 7,
    script: 'hiragana',
    title: 'الدرس 7: مجموعة الميم',
    subtitle: 'ま · み · む · め · も',
    characterIds: ['h-ma', 'h-mi', 'h-mu', 'h-me', 'h-mo'],
  },
  {
    id: 8,
    script: 'hiragana',
    title: 'الدرس 8: الياء وبداية الراء',
    subtitle: 'や · ゆ · よ · ら · り',
    characterIds: ['h-ya', 'h-yu', 'h-yo', 'h-ra', 'h-ri'],
  },
  {
    id: 9,
    script: 'hiragana',
    title: 'الدرس 9: بقية الراء والواو',
    subtitle: 'る · れ · ろ · わ · を',
    characterIds: ['h-ru', 'h-re', 'h-ro', 'h-wa', 'h-wo'],
  },
  {
    id: 10,
    script: 'hiragana',
    title: 'الدرس 10: النون الساكنة ومراجعة الهيراغانا',
    subtitle: 'ん ومراجعة شاملة',
    characterIds: ['h-n'],
  },
  {
    id: 11,
    script: 'katakana',
    title: 'الدرس 11: أصوات الكاتاكانا الأساسية',
    subtitle: 'ア · イ · ウ · エ · オ',
    characterIds: ['k-a', 'k-i', 'k-u', 'k-e', 'k-o'],
  },
  {
    id: 12,
    script: 'katakana',
    title: 'الدرس 12: كاتاكانا — مجموعة الكاف',
    subtitle: 'カ · キ · ク · ケ · コ',
    characterIds: ['k-ka', 'k-ki', 'k-ku', 'k-ke', 'k-ko'],
  },
  {
    id: 13,
    script: 'katakana',
    title: 'الدرس 13: كاتاكانا — مجموعة السين',
    subtitle: 'サ · シ · ス · セ · ソ',
    characterIds: ['k-sa', 'k-shi', 'k-su', 'k-se', 'k-so'],
  },
  {
    id: 14,
    script: 'katakana',
    title: 'الدرس 14: كاتاكانا — مجموعة التاء',
    subtitle: 'タ · チ · ツ · テ · ト',
    characterIds: ['k-ta', 'k-chi', 'k-tsu', 'k-te', 'k-to'],
  },
  {
    id: 15,
    script: 'katakana',
    title: 'الدرس 15: كاتاكانا — مجموعة النون',
    subtitle: 'ナ · ニ · ヌ · ネ · ノ',
    characterIds: ['k-na', 'k-ni', 'k-nu', 'k-ne', 'k-no'],
  },
  {
    id: 16,
    script: 'katakana',
    title: 'الدرس 16: كاتاكانا — مجموعة الهاء',
    subtitle: 'ハ · ヒ · フ · ヘ · ホ',
    characterIds: ['k-ha', 'k-hi', 'k-fu', 'k-he', 'k-ho'],
  },
  {
    id: 17,
    script: 'katakana',
    title: 'الدرس 17: كاتاكانا — مجموعة الميم',
    subtitle: 'マ · ミ · ム · メ · モ',
    characterIds: ['k-ma', 'k-mi', 'k-mu', 'k-me', 'k-mo'],
  },
  {
    id: 18,
    script: 'katakana',
    title: 'الدرس 18: كاتاكانا — الياء والراء',
    subtitle: 'ヤ · ユ · ヨ · ラ · リ',
    characterIds: ['k-ya', 'k-yu', 'k-yo', 'k-ra', 'k-ri'],
  },
  {
    id: 19,
    script: 'katakana',
    title: 'الدرس 19: كاتاكانا — بقية الراء والواو',
    subtitle: 'ル · レ · ロ · ワ · ヲ',
    characterIds: ['k-ru', 'k-re', 'k-ro', 'k-wa', 'k-wo'],
  },
  {
    id: 20,
    script: 'katakana',
    title: 'الدرس 20: النون الساكنة ومراجعة الكاتاكانا',
    subtitle: 'ン ومراجعة شاملة',
    characterIds: ['k-n'],
  },
];

export const DAKUTEN_GROUPS: {
  title: string;
  description: string;
  items: ExtendedSoundItem[];
}[] = [
  {
    title: 'صف الغين (g) — من مجموعة كا (か ← が)',
    description: 'إضافة نقطتين (゛ داكوتين) تحوّل صوت الكاف إلى صوت "ج" مصرية أو "غ" خفيفة (ga).',
    items: [
      { char: 'が', katakanaChar: 'ガ', romaji: 'ga', arabicApprox: 'غا' },
      { char: 'ぎ', katakanaChar: 'ギ', romaji: 'gi', arabicApprox: 'غي' },
      { char: 'ぐ', katakanaChar: 'グ', romaji: 'gu', arabicApprox: 'غو' },
      { char: 'げ', katakanaChar: 'ゲ', romaji: 'ge', arabicApprox: 'غيه' },
      { char: 'ご', katakanaChar: 'ゴ', romaji: 'go', arabicApprox: 'غو' },
    ],
  },
  {
    title: 'صف الزاي والجيم (z / j) — من مجموعة سا (さ ← ざ)',
    description: 'تتحول السين إلى زاي، بينما تتحول (し شي) إلى (じ جي).',
    items: [
      { char: 'ざ', katakanaChar: 'ザ', romaji: 'za', arabicApprox: 'زا' },
      { char: 'じ', katakanaChar: 'ジ', romaji: 'ji', arabicApprox: 'جي' },
      { char: 'ず', katakanaChar: 'ズ', romaji: 'zu', arabicApprox: 'زو' },
      { char: 'ぜ', katakanaChar: 'ゼ', romaji: 'ze', arabicApprox: 'زيه' },
      { char: 'ぞ', katakanaChar: 'ゾ', romaji: 'zo', arabicApprox: 'زو' },
    ],
  },
  {
    title: 'صف الدال (d) — من مجموعة تا (た ← だ)',
    description: 'تتحول التاء إلى دال، ولاحظ أن ぢ و づ نادرة وتُنطق غالباً مثل ji و zu.',
    items: [
      { char: 'だ', katakanaChar: 'ダ', romaji: 'da', arabicApprox: 'دا' },
      { char: 'ぢ', katakanaChar: 'ヂ', romaji: 'ji (di)', arabicApprox: 'جي' },
      { char: 'づ', katakanaChar: 'ヅ', romaji: 'zu (du)', arabicApprox: 'زو' },
      { char: 'で', katakanaChar: 'デ', romaji: 'de', arabicApprox: 'ديه' },
      { char: 'ど', katakanaChar: 'ド', romaji: 'do', arabicApprox: 'دو' },
    ],
  },
  {
    title: 'صف الباء (b) — من مجموعة ها (は ← ば)',
    description: 'إضافة النقطتين إلى مجموعة الهاء يحوّلها إلى حرف الباء.',
    items: [
      { char: 'ば', katakanaChar: 'バ', romaji: 'ba', arabicApprox: 'با' },
      { char: 'び', katakanaChar: 'ビ', romaji: 'bi', arabicApprox: 'بي' },
      { char: 'ぶ', katakanaChar: 'ブ', romaji: 'bu', arabicApprox: 'بو' },
      { char: 'べ', katakanaChar: 'ベ', romaji: 'be', arabicApprox: 'بيه' },
      { char: 'ぼ', katakanaChar: 'ボ', romaji: 'bo', arabicApprox: 'بو' },
    ],
  },
  {
    title: 'الهانداكوتين: صف الباء الثقيلة (p) — دائرة صغيرة (゜)',
    description: 'إضافة دائرة صغيرة على مجموعة الهاء يعطي صوت (P) الهوائي (مثل كلمة Paper).',
    items: [
      { char: 'ぱ', katakanaChar: 'パ', romaji: 'pa', arabicApprox: 'با (P)' },
      { char: 'ぴ', katakanaChar: 'ピ', romaji: 'pi', arabicApprox: 'بي (P)' },
      { char: 'ぷ', katakanaChar: 'プ', romaji: 'pu', arabicApprox: 'بو (P)' },
      { char: 'ぺ', katakanaChar: 'ペ', romaji: 'pe', arabicApprox: 'بيه (P)' },
      { char: 'ぽ', katakanaChar: 'ポ', romaji: 'po', arabicApprox: 'بو (P)' },
    ],
  },
];

export const YOON_GROUPS: {
  title: string;
  items: ExtendedSoundItem[];
}[] = [
  {
    title: 'مجموعة كيا / غيا (kya / gya)',
    items: [
      { char: 'きゃ', katakanaChar: 'キャ', romaji: 'kya', arabicApprox: 'كيا' },
      { char: 'きゅ', katakanaChar: 'キュ', romaji: 'kyu', arabicApprox: 'كيو' },
      { char: 'きょ', katakanaChar: 'キョ', romaji: 'kyo', arabicApprox: 'كيو' },
      { char: 'ぎゃ', katakanaChar: 'ギャ', romaji: 'gya', arabicApprox: 'غيا' },
      { char: 'ぎゅ', katakanaChar: 'ギュ', romaji: 'gyu', arabicApprox: 'غيو' },
      { char: 'ぎょ', katakanaChar: 'ギョ', romaji: 'gyo', arabicApprox: 'غيو' },
    ],
  },
  {
    title: 'مجموعة شا / جا (sha / ja)',
    items: [
      { char: 'しゃ', katakanaChar: 'シャ', romaji: 'sha', arabicApprox: 'شا' },
      { char: 'しゅ', katakanaChar: 'シュ', romaji: 'shu', arabicApprox: 'شو' },
      { char: 'しょ', katakanaChar: 'ショ', romaji: 'sho', arabicApprox: 'شو' },
      { char: 'じゃ', katakanaChar: 'ジャ', romaji: 'ja', arabicApprox: 'جا' },
      { char: 'じゅ', katakanaChar: 'ジュ', romaji: 'ju', arabicApprox: 'جو' },
      { char: 'じょ', katakanaChar: 'ジョ', romaji: 'jo', arabicApprox: 'جو' },
    ],
  },
  {
    title: 'مجموعة تشا / نيا (cha / nya)',
    items: [
      { char: 'ちゃ', katakanaChar: 'チャ', romaji: 'cha', arabicApprox: 'تشا' },
      { char: 'ちゅ', katakanaChar: 'チュ', romaji: 'chu', arabicApprox: 'تشو' },
      { char: 'ちょ', katakanaChar: 'チョ', romaji: 'cho', arabicApprox: 'تشو' },
      { char: 'にゃ', katakanaChar: 'ニャ', romaji: 'nya', arabicApprox: 'نيا' },
      { char: 'にゅ', katakanaChar: 'ニュ', romaji: 'nyu', arabicApprox: 'نيو' },
      { char: 'にょ', katakanaChar: 'ニョ', romaji: 'nyo', arabicApprox: 'نيو' },
    ],
  },
  {
    title: 'مجموعات هيا / بيا / بيا / ميا / ريا',
    items: [
      { char: 'ひゃ', katakanaChar: 'ヒャ', romaji: 'hya', arabicApprox: 'هيا' },
      { char: 'ひゅ', katakanaChar: 'ヒュ', romaji: 'hyu', arabicApprox: 'هيو' },
      { char: 'ひょ', katakanaChar: 'ヒョ', romaji: 'hyo', arabicApprox: 'هيو' },
      { char: 'びゃ', katakanaChar: 'ビャ', romaji: 'bya', arabicApprox: 'بيا' },
      { char: 'ぴゃ', katakanaChar: 'ピャ', romaji: 'pya', arabicApprox: 'بيا (P)' },
      { char: 'みゃ', katakanaChar: 'ミャ', romaji: 'mya', arabicApprox: 'ميا' },
      { char: 'りゃ', katakanaChar: 'リャ', romaji: 'rya', arabicApprox: 'ريا' },
      { char: 'りゅ', katakanaChar: 'リュ', romaji: 'ryu', arabicApprox: 'ريو' },
      { char: 'りょ', katakanaChar: 'リョ', romaji: 'ryo', arabicApprox: 'ريو' },
    ],
  },
];

export const EXTENDED_RULES: ExtendedRuleCard[] = [
  {
    id: 'long-vowels',
    title: 'المدّ الطويل (الحروف الممدودة)',
    summary:
      'في الهيراغانا يُمد الحرف بإضافة حرف صوتي بعده (مثل あ أو う أو い). أما في الكاتاكانا فنستخدم شرطة المدّ البسيطة (ー) لإطالة الصوت.',
    examples: [
      { jp: 'おかあさん', romaji: 'okāsan', arabicApprox: 'أوكاسان', meaning: 'أم' },
      { jp: 'がっこう', romaji: 'gakkō', arabicApprox: 'غاكّو', meaning: 'مدرسة' },
      { jp: 'コーヒー', romaji: 'kōhī', arabicApprox: 'كوهي', meaning: 'قهوة' },
      { jp: 'ケーキ', romaji: 'kēki', arabicApprox: 'كيكي', meaning: 'كعكة' },
    ],
  },
  {
    id: 'small-tsu',
    title: 'التشديد بالحرف الصغير (っ / ッ)',
    summary:
      'عندما يأتي الحرف (っ) أو (ッ) بحجم صغير قبل حرف آخر، فإنه يضاعف نطق الحرف الذي يليه مثل الشدّة في اللغة العربية تماماً!',
    examples: [
      { jp: 'きって', romaji: 'kitte', arabicApprox: 'كيتّيه', meaning: 'طابع بريد' },
      { jp: 'ざっし', romaji: 'zasshi', arabicApprox: 'زاشّي', meaning: 'مجلة' },
      { jp: 'カップ', romaji: 'kappu', arabicApprox: 'كابّو', meaning: 'كوب' },
      { jp: 'ベッド', romaji: 'beddo', arabicApprox: 'بيدّو', meaning: 'سرير' },
    ],
  },
  {
    id: 'pronunciation-differences',
    title: 'فروقات النطق الشائعة للمبتدئين',
    summary:
      'بعض الحروف اليابانية تنحرف عن القاعدة المتوقعة أو تختلف عن العربية والإنجليزية. انتبه لهذه الفروقات الخمسة لتبدو لهجتك طبيعية:',
    examples: [
      {
        jp: 'し · ち · つ',
        romaji: 'shi · chi · tsu',
        arabicApprox: 'شي · تشي · تسو',
        meaning: 'لا تنطقها سي أو تي أو تو',
      },
      {
        jp: 'ふ',
        romaji: 'fu',
        arabicApprox: 'فو هوائية',
        meaning: 'انفخ الهواء بين الشفتين دون لمس الأسنان',
      },
      {
        jp: 'ら · り · る · れ · ろ',
        romaji: 'ra · ri · ru · re · ro',
        arabicApprox: 'بين الراء واللام',
        meaning: 'لمسة واحدة خفيفة للسان خلف الأسنان العليا',
      },
      {
        jp: 'は و を كأدوات',
        romaji: 'wa · o',
        arabicApprox: 'وا · أو',
        meaning: 'تُنطق は كـ wa و を كـ o في الجمل',
      },
    ],
  },
];
