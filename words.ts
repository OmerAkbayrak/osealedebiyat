export interface WordPair {
  id: string;
  term: string;
  turkish: string;
  leftImage: string;
  rightImage: string;
  tabooWords: [string, string, string, string, string];
  category: string;
}

export const CARD_BACK_IMAGE = '/assets/cards/card_back.jpg';

export const WORD_PAIRS: WordPair[] = [
  {
    id: 'feed',
    term: 'Feed',
    turkish: 'Akış Sayfası',
    leftImage: '/assets/cards/feed_left.jpg',
    rightImage: '/assets/cards/feed_right.jpg',
    tabooWords: ['Akış', 'Sayfa', 'Gönderi', 'Kaydırmak', 'Sosyal medya'],
    category: 'İçerik ve Profil',
  },
  {
    id: 'trend',
    term: 'Trend',
    turkish: 'Akım',
    leftImage: '/assets/cards/trend_left.jpg',
    rightImage: '/assets/cards/trend_right.jpg',
    tabooWords: ['Akım', 'Popüler', 'Moda', 'Gündem', 'Viral'],
    category: 'Sosyal Eğilim',
  },
  {
    id: 'red-flag',
    term: 'Red flag',
    turkish: 'Zararlı karakter',
    leftImage: '/assets/cards/red-flag_left.jpg',
    rightImage: '/assets/cards/red-flag_right.jpg',
    tabooWords: ['Zararlı', 'Uyarı', 'Tehlike', 'İlişki', 'İşaret'],
    category: 'Davranış ve Karakter',
  },
  {
    id: 'ghosting',
    term: 'Ghosting',
    turkish: 'Bir anda iletişimi kesip ortadan kaybolmak',
    leftImage: '/assets/cards/ghosting_left.jpg',
    rightImage: '/assets/cards/ghosting_right.jpg',
    tabooWords: ['Kaybolmak', 'İletişim', 'Mesaj', 'Sessiz', 'Hayalet'],
    category: 'Davranış ve Karakter',
  },
  {
    id: 'spoiler',
    term: 'Spoiler',
    turkish: 'Sürprizbozan',
    leftImage: '/assets/cards/spoiler_left.jpg',
    rightImage: '/assets/cards/spoiler_right.jpg',
    tabooWords: ['Sürprizbozan', 'Son', 'Film', 'Anlatmak', 'İzlemek'],
    category: 'Bilgi ve İzleme',
  },
  {
    id: 'hashtag',
    term: 'Hashtag',
    turkish: 'Etiket',
    leftImage: '/assets/cards/hashtag_left.jpg',
    rightImage: '/assets/cards/hashtag_right.jpg',
    tabooWords: ['Etiket', 'Kare', 'Konu', 'Başlık', 'Paylaşım'],
    category: 'Etkileşim ve İletişim',
  },
  {
    id: 'mention',
    term: 'Mention',
    turkish: 'Etiketleme',
    leftImage: '/assets/cards/mention_left.jpg',
    rightImage: '/assets/cards/mention_right.jpg',
    tabooWords: ['Etiketleme', 'İsim', 'Bahsetmek', 'Bildirim', 'Kullanıcı'],
    category: 'Etkileşim ve İletişim',
  },
  {
    id: 'green-flag',
    term: 'Green Flag',
    turkish: 'Güven Veren Karakter',
    leftImage: '/assets/cards/green-flag_left.jpg',
    rightImage: '/assets/cards/green-flag_right.jpg',
    tabooWords: ['Güven', 'Olumlu', 'Karakter', 'İlişki', 'İşaret'],
    category: 'Davranış ve Karakter',
  },
  {
    id: 'follow',
    term: 'Follow',
    turkish: 'Takip Etmek',
    leftImage: '/assets/cards/follow_left.jpg',
    rightImage: '/assets/cards/follow_right.jpg',
    tabooWords: ['Takip', 'Abone', 'Profil', 'Hesap', 'Eklemek'],
    category: 'Etkileşim ve İletişim',
  },
  {
    id: 'post',
    term: 'Post',
    turkish: 'Gönderi',
    leftImage: '/assets/cards/post_left.jpg',
    rightImage: '/assets/cards/post_right.jpg',
    tabooWords: ['Gönderi', 'Paylaşmak', 'Fotoğraf', 'İçerik', 'Yayınlamak'],
    category: 'İçerik ve Profil',
  },
  {
    id: 'flexing',
    term: 'Flexing',
    turkish: 'Gösteriş Yapmak',
    leftImage: '/assets/cards/flexing_left.jpg',
    rightImage: '/assets/cards/flexing_right.jpg',
    tabooWords: ['Gösteriş', 'Övünmek', 'Para', 'Hava atmak', 'Zengin'],
    category: 'Sosyal Eğilim',
  },
  {
    id: 'cringe',
    term: 'Cringe',
    turkish: 'Utanç Verici',
    leftImage: '/assets/cards/cringe_left.jpg',
    rightImage: '/assets/cards/cringe_right.jpg',
    tabooWords: ['Utanç', 'Başkası', 'Garip', 'Tuhaf', 'Mahcup'],
    category: 'Sosyal Eğilim',
  },
  {
    id: 'bio',
    term: 'Bio',
    turkish: 'Profil Bilgisi',
    leftImage: '/assets/cards/bio_left.jpg',
    rightImage: '/assets/cards/bio_right.jpg',
    tabooWords: ['Profil', 'Bilgi', 'Hakkında', 'Tanıtım', 'Açıklama'],
    category: 'İçerik ve Profil',
  },
  {
    id: 'stalking',
    term: 'Stalking',
    turkish: 'Gizlice Takip Etmek',
    leftImage: '/assets/cards/stalking_left.jpg',
    rightImage: '/assets/cards/stalking_right.jpg',
    tabooWords: ['Gizlice', 'Takip', 'Araştırmak', 'Bakmak', 'Eski'],
    category: 'Bilgi ve İzleme',
  },
  {
    id: 'dm',
    term: 'DM',
    turkish: 'Özel Mesaj',
    leftImage: '/assets/cards/dm_left.jpg',
    rightImage: '/assets/cards/dm_right.jpg',
    tabooWords: ['Özel mesaj', 'Kutu', 'Yazmak', 'Sohbet', 'Göndermek'],
    category: 'Etkileşim ve İletişim',
  },
  {
    id: 'story',
    term: 'Story',
    turkish: 'hikâye',
    leftImage: '/assets/cards/story_left.jpg',
    rightImage: '/assets/cards/story_right.jpg',
    tabooWords: ['Hikâye', 'Yirmi dört', 'Saat', 'Anlık', 'Paylaşım'],
    category: 'İçerik ve Profil',
  },
  {
    id: 'tutorial',
    term: 'Tutorial',
    turkish: 'Rehber',
    leftImage: '/assets/cards/tutorial_left.jpg',
    rightImage: '/assets/cards/tutorial_right.jpg',
    tabooWords: ['Rehber', 'Öğretici', 'Nasıl', 'Video', 'Adım'],
    category: 'Bilgi ve İzleme',
  },
  {
    id: 'unfollow',
    term: 'Unfollow',
    turkish: 'Takibi Bırakmak',
    leftImage: '/assets/cards/unfollow_left.jpg',
    rightImage: '/assets/cards/unfollow_right.jpg',
    tabooWords: ['Bırakmak', 'Çıkmak', 'Takip', 'Silmek', 'Hesap'],
    category: 'Etkileşim ve İletişim',
  },
  {
    id: 'troll',
    term: 'Troll',
    turkish: 'Kışkırtıcı Kişi',
    leftImage: '/assets/cards/troll_left.jpg',
    rightImage: '/assets/cards/troll_right.jpg',
    tabooWords: ['Kışkırtıcı', 'Şaka', 'Yorum', 'Dalga', 'Rahatsız'],
    category: 'Davranış ve Karakter',
  },
  {
    id: 'delulu',
    term: 'Delulu',
    turkish: 'Hayalperest',
    leftImage: '/assets/cards/delulu_left.jpg',
    rightImage: '/assets/cards/delulu_right.jpg',
    tabooWords: ['Hayalperest', 'Gerçek', 'İnanmak', 'Hayal', 'Kurmaca'],
    category: 'Davranış ve Karakter',
  },
];

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
    const buf = new Uint32Array(1);
    let value = 0;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface WordCycleState {
  remainingIds: string[];
  lastId: string | null;
}

export function loadWordCycle(storageKey: string): WordCycleState {
  if (typeof window === 'undefined') {
    return { remainingIds: [], lastId: null };
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { remainingIds: [], lastId: null };
    const parsed = JSON.parse(raw) as Partial<WordCycleState>;
    const validIds = new Set(WORD_PAIRS.map((p) => p.id));
    const remainingIds = Array.isArray(parsed.remainingIds)
      ? parsed.remainingIds.filter((id): id is string => typeof id === 'string' && validIds.has(id))
      : [];
    const lastId =
      typeof parsed.lastId === 'string' && validIds.has(parsed.lastId) ? parsed.lastId : null;
    return { remainingIds, lastId };
  } catch {
    return { remainingIds: [], lastId: null };
  }
}

export function saveWordCycle(storageKey: string, state: WordCycleState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

/**
 * Draws the next word pair from a persisted non-repeating pool.
 * Every word is shown once before any word repeats; when exhausted,
 * reshuffles and guarantees the new first word differs from the previous word.
 */
export function drawNextWordPair(storageKey: string): {
  pair: WordPair;
  remainingCount: number;
} {
  const state = loadWordCycle(storageKey);
  let pool = state.remainingIds;

  if (pool.length === 0) {
    pool = shuffleArray(WORD_PAIRS.map((p) => p.id));
    if (pool.length > 1 && state.lastId && pool[0] === state.lastId) {
      const swapIdx = 1 + randomInt(pool.length - 1);
      [pool[0], pool[swapIdx]] = [pool[swapIdx], pool[0]];
    }
  }

  const [nextId, ...rest] = pool;
  const pair = WORD_PAIRS.find((p) => p.id === nextId) ?? shuffleArray(WORD_PAIRS)[0];

  saveWordCycle(storageKey, {
    remainingIds: rest,
    lastId: pair.id,
  });

  return { pair, remainingCount: rest.length };
}

/**
 * Creates a fresh shuffled deck starting with items not recently used.
 */
export function buildNonRepeatingDeck(storageKey: string): WordPair[] {
  const state = loadWordCycle(storageKey);
  const allIds = WORD_PAIRS.map((p) => p.id);
  const validRemaining = state.remainingIds.filter((id) => allIds.includes(id));

  let orderedIds: string[];
  if (validRemaining.length > 0) {
    const usedIds = allIds.filter((id) => !validRemaining.includes(id));
    orderedIds = [...shuffleArray(validRemaining), ...shuffleArray(usedIds)];
  } else {
    orderedIds = shuffleArray(allIds);
  }

  if (orderedIds.length > 1 && state.lastId && orderedIds[0] === state.lastId) {
    const swapIdx = 1 + randomInt(orderedIds.length - 1);
    [orderedIds[0], orderedIds[swapIdx]] = [orderedIds[swapIdx], orderedIds[0]];
  }

  return orderedIds
    .map((id) => WORD_PAIRS.find((p) => p.id === id))
    .filter((p): p is WordPair => Boolean(p));
}
