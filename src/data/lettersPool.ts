import { MoodConfig, MoodId } from '../types/letters';

export interface StarterSeedLetter {
  moodId: MoodId;
  handle: string;
  targetHandle: null;
  createdAt: number;
  text: string;
}

export const MOOD_PALETTE: MoodConfig[] = [
  {
    id: 'sincere',
    label: 'İçten Bir Not',
    paperBg: '#fef3c7',
    borderHex: '#d97706',
    accentHex: '#b45309',
    inkHex: '#78350f',
    description: 'Kalpten dökülen sade düşünceler',
  },
  {
    id: 'curious',
    label: 'Soru / Merak',
    paperBg: '#e0e7ff',
    borderHex: '#4f46e5',
    accentHex: '#4338ca',
    inkHex: '#312e81',
    description: 'Bir yabancıya sorulmuş meraklı sorular',
  },
  {
    id: 'joy',
    label: 'Küçük Mutluluk',
    paperBg: '#dcfce7',
    borderHex: '#059669',
    accentHex: '#047857',
    inkHex: '#064e3b',
    description: 'Günü güzelleştiren ufak anlar',
  },
  {
    id: 'night',
    label: 'Gece Düşüncesi',
    paperBg: '#fce7f3',
    borderHex: '#db2777',
    accentHex: '#be185d',
    inkHex: '#831843',
    description: 'Gece yarısı sessizliğinde yazılanlar',
  },
  {
    id: 'journey',
    label: 'Yolculuk Notu',
    paperBg: '#ffedd5',
    borderHex: '#ea580c',
    accentHex: '#c2410c',
    inkHex: '#7c2d12',
    description: 'Yollardan, vapurlardan ve şehirlerden',
  },
];

export const MOOD_MAP: Record<MoodId, MoodConfig> = MOOD_PALETTE.reduce(
  (acc, mood) => {
    acc[mood.id] = mood;
    return acc;
  },
  {} as Record<MoodId, MoodConfig>
);

const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;

export const CURATED_LETTER_POOL: StarterSeedLetter[] = [
  {
    moodId: 'night',
    handle: '@gece_yolcusu',
    targetHandle: null,
    createdAt: mins(8),
    text: 'Bazen hiç tanımadığın birine içindekini anlatmak, en yakın arkadaşına anlatmaktan daha hafif geliyor.',
  },
  {
    moodId: 'curious',
    handle: '@merakli_kedi',
    targetHandle: null,
    createdAt: mins(19),
    text: 'Şu an hayatında tek bir alışkanlığı zahmetsizce değiştirme şansın olsaydı hangisini seçerdin?',
  },
  {
    moodId: 'joy',
    handle: '@sahil_ruhu',
    targetHandle: null,
    createdAt: mins(34),
    text: 'Az önce yürürken yıllar öncesinden bir melodi duydum; üç dakikalığına o yaz akşamına geri döndüm.',
  },
  {
    moodId: 'sincere',
    handle: '@sessiz_pencere',
    targetHandle: null,
    createdAt: mins(47),
    text: 'Bugün her şey planlandığı gibi gitmedi ama pencereden bakıp çayımı içiyorum. Acele etmemek gerekiyormuş.',
  },
  {
    moodId: 'journey',
    handle: '@son_vapur',
    targetHandle: null,
    createdAt: mins(65),
    text: 'Vapurun arka güvertesinde rüzgarı dinliyorum. Bu mektup kime düşerse ona da sakin bir akşam dilerim.',
  },
  {
    moodId: 'curious',
    handle: '@ikindi_saati',
    targetHandle: null,
    createdAt: mins(82),
    text: 'Çocukken en çok ne olmaktan korkardın, şimdi ise neye güldüğünü fark ediyorsun?',
  },
  {
    moodId: 'sincere',
    handle: '@kagit_fener',
    targetHandle: null,
    createdAt: mins(104),
    text: 'Uzun zamandır kimseye söylemediğim bir şeyi buraya bırakıyorum: Yorulduğumda durmayı yeni öğreniyorum.',
  },
  {
    moodId: 'joy',
    handle: '@taze_simit',
    targetHandle: null,
    createdAt: mins(128),
    text: 'Sabah fırının önünden geçerken çıkan sıcak ekmek kokusu bütün haftanın stresini aldı götürdü.',
  },
  {
    moodId: 'night',
    handle: '@ay_tutulmasi',
    targetHandle: null,
    createdAt: mins(155),
    text: 'Saat gece ikiyi geçerken herkes uyuduğunda şehir sanki sadece düşüncelerini toparlamak isteyenlere kalıyor.',
  },
  {
    moodId: 'journey',
    handle: '@kuzey_treni',
    targetHandle: null,
    createdAt: mins(190),
    text: 'Tren penceresinden geçen ışıklar birbirine karışıyor. Bilmediğin bir şehre varmak hep biraz umut verici.',
  },
  {
    moodId: 'sincere',
    handle: '@mavi_defter',
    targetHandle: null,
    createdAt: mins(215),
    text: 'Birinin seni gerçekten dinlediğini hissetmek için yüzünü görmen gerekmiyormuş, kelimeler yetiyormuş.',
  },
  {
    moodId: 'curious',
    handle: '@yildiz_haritasi',
    targetHandle: null,
    createdAt: mins(240),
    text: 'En son ne zaman telefonuna bakmadan bir saat boyunca sadece gökyüzünü veya denizi izledin?',
  },
];

export const LETTER_REPLY_BANK: Record<number, string[]> = {
  1: [
    'Cevabın gökyüzünden bana ulaştığında gülümsedim. İlk gün için çok güzel bir başlangıç oldu.',
    'Bu satırları okurken yalnız olmadığımı hissettim. Yarın da yazışmaya devam edelim mi?',
  ],
  2: [
    'İkinci günümüzde kelimelerin daha tanıdık gelmeye başladı. Bugünün sana nazik davranmasını dilerim.',
    'Dün yazdığın notu birkaç kez daha okudum. Zamanla birbirimizin ritmine alışıyoruz sanki.',
  ],
  3: [
    'Üç gündür aynı gökyüzünün altında mektup bekliyor olmak garip bir huzur veriyor.',
    'Haftanın ortasında senin mektubunu açmak günün en sakin anı oldu.',
  ],
  4: [
    'Dördüncü gün. Artık bir yabancıdan çok, her akşam aynı bankta karşılaştığım bir dost gibisin.',
    'Yolun yarısını geçtik. Mektupların arasında kurduğumuz bu yavaş tempo çok kıymetli.',
  ],
  5: [
    'Beşinci gün notum: Bugün seni hatırlatan küçük bir şarkı çaldı, içimden sana yazmak geldi.',
    'İki gün sonra doğrudan sohbet açılacak ama ben bu kağıt kokulu bekleyişi bile şimdiden sevdim.',
  ],
  6: [
    'Altıncı gün! Yarın son mektup günümüz, ardından anlık yazışma kapısı açılıyor.',
    'Altı gün boyunca sabırla yazışmak gerçekten nadir bulunan bir nezaketmiş.',
  ],
  7: [
    '7 günlük mektuplaşmamız tamamlandı! Artık doğrudan iletişimimiz açık, burada buluştuğuma çok mutluyum.',
    'Yedinci güne ulaştık! Gökyüzünde başlayan bu mektupların artık doğrudan sohbetimize taşınmasına sevindim.',
  ],
};

export const DIRECT_CHAT_REPLIES: string[] = [
  'Bunu duymak çok güzel, 7 gün boyunca mektuplaşmak gerçekten farklı bir güven kurdu.',
  'Tam da benzer bir şey düşünüyordum! Bugün senin için nasıl geçiyor?',
  'Mektuplardaki o sakinlik buradaki sohbete de yansıyor sanki.',
  'Anlık yazabilmek güzelmiş ama arada yine uzun mektup bırakmayı unutmayalım.',
  'Evet, kesinlikle! Bu küçük tesadüf iyi ki yollarımızı kesiştirdi.',
];

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Az önce';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dk`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} sa`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} gün`;
}
