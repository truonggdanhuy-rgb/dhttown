import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Compass,
  Fish,
  Gem,
  Gift,
  Hammer,
  Home,
  MapPin,
  Pause,
  Pickaxe,
  RotateCcw,
  ScrollText,
  Smartphone,
  Sparkles,
  Store,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { AvatarCanvas } from './AvatarCanvas';

const ONBOARDING_STORAGE_PREFIX = 'dhttown_onboarding_seen_v1:';
const GUIDE_AUTOPLAY_KEY = 'dhttown_guide_autoplay_v1';

export function hasSeenOnboardingGuide(publicId: string): boolean {
  if (!publicId) return false;
  try {
    return window.localStorage.getItem(`${ONBOARDING_STORAGE_PREFIX}${publicId}`) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingGuideSeen(publicId: string): void {
  if (!publicId) return;
  try {
    window.localStorage.setItem(`${ONBOARDING_STORAGE_PREFIX}${publicId}`, '1');
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function readSavedAutoPlay(): boolean {
  try {
    const raw = window.localStorage.getItem(GUIDE_AUTOPLAY_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

function saveAutoPlayPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(GUIDE_AUTOPLAY_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors.
  }
}

export type GuideQuickMap = 'xom_cui' | 'desert' | 'house';

interface GuideFactRow {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface GuideStep {
  id: string;
  shortTitle: string;
  kicker: string;
  title: string;
  lead: string;
  spokenText: string;
  audioUrl: string;
  action: CharacterAction;
  facts?: GuideFactRow[];
  shopColumns?: {
    upper: { name: string; desc: string }[];
    lower: { name: string; desc: string }[];
  };
  tip: string;
  quickMap?: GuideQuickMap;
  quickMapLabel?: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'step_01',
    shortTitle: 'Di chuyển',
    kicker: 'Khởi đầu',
    title: 'Chào mừng & Di chuyển',
    lead: 'Chào mừng bạn đến với DHT Town Online! Nắm nhanh cách đi lại và chuyển bản đồ để bắt đầu kiếm Xu ngay.',
    spokenText:
      'Chào mừng bạn đến với DHT Town Online! Tài khoản mới sẽ có sẵn một trăm năm mươi xu và cấp một. Bạn hãy chạm trực tiếp xuống đất hoặc dùng các phím mũi tên để di chuyển. Nhấn biểu tượng Bản đồ ở góc trên bên trái để đi nhanh giữa Thị Trấn, Sa Mạc và Nhà riêng nhé!',
    audioUrl: './audio/guide/step_01.mp3',
    action: 'wave',
    facts: [
      {
        label: 'Tài sản ban đầu',
        value: '150 Xu · Cấp 1 (cần 10 EXP để lên Cấp 2, mỗi cấp tăng dần).',
        icon: Coins,
      },
      {
        label: 'Cách di chuyển',
        value: 'Chạm hoặc bấm trực tiếp xuống mặt đất, hoặc dùng phím WASD / mũi tên.',
        icon: Compass,
      },
      {
        label: 'Bản đồ (góc trên trái)',
        value: 'Chuyển nhanh giữa Thị Trấn, Sa Mạc và Về Nhà. Ngay bên dưới là số Xu hiện có.',
        icon: MapPin,
      },
      {
        label: 'Góc trên bên phải',
        value: 'Mở Hành động (vẫy tay, cổ vũ, ngồi...) và Điện thoại cá nhân.',
        icon: Smartphone,
      },
    ],
    tip: 'Với 150 Xu đầu, bạn đủ mua ngay cả Cần Câu Tre (50 Xu) lẫn Cuốc Gỗ (100 Xu).',
  },
  {
    id: 'step_02',
    shortTitle: 'Câu cá',
    kicker: 'Kiếm Xu cơ bản',
    title: 'Câu cá kiếm Xu',
    lead: 'Nghề nhẹ nhàng và dễ thu Xu nhất cho người mới ngay tại bờ sông Thị Trấn.',
    spokenText:
      'Cách kiếm xu dễ nhất là câu cá. Bạn hãy đi tới Quầy Cần Câu ở góc dưới bên phải Thị Trấn, sát bờ sông, để mua Cần Câu Tre với giá năm mươi xu. Sau đó mở Điện thoại, chọn Trang bị để cầm cần, rồi ra bờ sông hoặc bến đò thả câu. Cá câu được bán ngay tại Quầy Cần Câu, giá từ hai mươi lăm đến bảy mươi lăm xu tùy độ hiếm.',
    audioUrl: './audio/guide/step_02.mp3',
    action: 'cheer',
    facts: [
      {
        label: 'Mua cần ở đâu',
        value: 'Quầy Cần Câu — góc dưới bên phải Thị Trấn, sát bờ sông.',
        icon: MapPin,
      },
      {
        label: 'Giá Cần Câu Tre',
        value: '50 Xu (mua một lần, dùng lâu dài).',
        icon: Coins,
      },
      {
        label: 'Cách trang bị & câu',
        value: 'Mở Điện thoại → Trang bị để cầm cần, rồi ra bờ sông hoặc Bến đò (thẳng dưới Cổng Làng).',
        icon: Anchor,
      },
      {
        label: 'Giá bán cá & thể lực',
        value: 'Phổ biến 25 Xu · Trung bình 42 Xu · Hiếm 75 Xu. Bán tại Quầy Cần Câu. Tối đa 15 thể lực (hồi 1 mỗi 18 giây).',
        icon: Fish,
      },
    ],
    tip: 'Xem lại toàn bộ các loài cá đã sưu tầm trong Điện thoại → Sổ cá.',
    quickMap: 'xom_cui',
    quickMapLabel: 'Về Thị Trấn',
  },
  {
    id: 'step_03',
    shortTitle: 'Đào quặng',
    kicker: 'Sa Mạc',
    title: 'Mua cuốc & Đào quặng',
    lead: 'Lên Sa Mạc khai thác đá phát sáng để tìm các mảnh quặng quý làm nguyên liệu rèn và giao đơn.',
    spokenText:
      'Với một trăm xu còn lại, bạn ghé Lò Rèn Thị Trấn ở góc dưới bên trái để mua Cuốc Gỗ. Mở Điện thoại, chọn Trang bị để đeo cuốc. Tiếp theo mở Bản đồ, đi tới Sa Mạc và đào các mỏ đá phát sáng để tìm mảnh Đồng, Vàng, Thạch Anh và Kim Cương. Cuốc có ba mươi lần dùng, khi mòn bạn sửa ngay trong mục Trang bị.',
    audioUrl: './audio/guide/step_03.mp3',
    action: 'jump',
    facts: [
      {
        label: 'Mua cuốc ở đâu',
        value: 'Lò Rèn Thị Trấn — góc dưới bên trái Thị Trấn.',
        icon: MapPin,
      },
      {
        label: 'Giá & độ bền',
        value: 'Cuốc Gỗ giá 100 Xu · Độ bền 30 lần đào (sửa đầy 45 Xu trong Điện thoại → Trang bị).',
        icon: Pickaxe,
      },
      {
        label: 'Đào ở đâu',
        value: 'Mở Bản đồ (góc trên trái) → Sa Mạc, sau đó đeo cuốc và đào các tảng đá phát sáng.',
        icon: Compass,
      },
      {
        label: 'Quặng thu được',
        value: 'Mảnh Đồng, Mảnh Vàng, Mảnh Thạch Anh và Mảnh Kim Cương.',
        icon: Gem,
      },
    ],
    tip: 'Nhớ mở Điện thoại → Trang bị để chuyển sang cầm Cuốc Gỗ trước khi đào.',
    quickMap: 'desert',
    quickMapLabel: 'Đi tới Sa Mạc',
  },
  {
    id: 'step_04',
    shortTitle: 'Lò rèn',
    kicker: 'Chế tác',
    title: 'Lò Rèn & Trang sức',
    lead: 'Biến các mảnh quặng đào được thành trang sức giá trị cao tại Lò Rèn Thị Trấn.',
    spokenText:
      'Sau khi đào được quặng ở Sa Mạc, bạn quay về Lò Rèn Thị Trấn ở góc dưới bên trái. Chọn mục Rèn Trang Sức để chế tác trang sức từ các mảnh quặng, rồi chuyển sang mục Bán Trang Sức để thu về thật nhiều xu. Bạn cũng có thể giữ lại quặng và trang sức để giao đơn hàng hằng ngày.',
    audioUrl: './audio/guide/step_04.mp3',
    action: 'idle',
    facts: [
      {
        label: 'Vị trí Lò Rèn',
        value: 'Lò Rèn Thị Trấn — góc dưới bên trái Thị Trấn.',
        icon: MapPin,
      },
      {
        label: 'Rèn Trang Sức',
        value: 'Mở tab Rèn Trang Sức để chế tác từ Mảnh Đồng, Vàng, Thạch Anh, Kim Cương.',
        icon: Hammer,
      },
      {
        label: 'Bán Trang Sức',
        value: 'Chuyển sang tab Bán Trang Sức để bán lấy Xu ngay tại quầy.',
        icon: Coins,
      },
      {
        label: 'Xem kho khoáng sản',
        value: 'Kiểm tra số quặng và trang sức đang có trong Điện thoại → Khoáng sản.',
        icon: Gem,
      },
    ],
    tip: 'Chừa lại một ít quặng và trang sức để giao Đơn Hàng Thị Trấn sẽ lời Xu hơn bán lẻ.',
    quickMap: 'xom_cui',
    quickMapLabel: 'Về Thị Trấn',
  },
  {
    id: 'step_05',
    shortTitle: 'Nhiệm vụ',
    kicker: 'Thưởng lớn',
    title: 'Nhiệm vụ ngày & Đơn Thị Trấn',
    lead: 'Hai điểm giao đơn đặt ngay cạnh nhau trước Cái Miễu, giúp bạn tăng Xu và EXP nhanh nhất.',
    spokenText:
      'Để nhận nhiều xu và điểm kinh nghiệm, hãy ghé quảng trường trung tâm trước Cái Miễu, nằm bên trái Cổng Làng. Bảng Cáo Thị là Đơn Hàng Thị Trấn làm mới mỗi ngày, chỉ cần gom đủ vật phẩm rồi bấm Giao Trọn Đơn. Ngay bên cạnh là Đơn Hàng Xe Bò có tám đơn liên tục, thưởng thêm mười lăm phần trăm xu.',
    audioUrl: './audio/guide/step_05.mp3',
    action: 'cheer',
    facts: [
      {
        label: 'Vị trí quảng trường',
        value: 'Trước Cái Miễu — ngay bên trái Cổng Làng trung tâm Thị Trấn.',
        icon: MapPin,
      },
      {
        label: 'Đơn Hàng Thị Trấn',
        value: 'Tại Bảng Cáo Thị · Làm mới mỗi ngày (00:00). Gom đủ cá, quặng, trang sức rồi bấm Giao Trọn Đơn (+22% thưởng Xu & nhiều EXP).',
        icon: ScrollText,
      },
      {
        label: 'Đơn Hàng Xe Bò',
        value: 'Ngay sát bên Bảng Cáo Thị · Luôn có 8 đơn (2 hàng × 4 đơn), thưởng thêm +15% Xu.',
        icon: Coins,
      },
      {
        label: 'Đổi đơn Xe Bò',
        value: 'Đơn khó có thể bấm xóa bỏ; đơn mới sẽ tự xuất hiện sau 30 phút.',
        icon: RotateCcw,
      },
    ],
    tip: 'Ưu tiên hoàn thành Đơn Hàng Thị Trấn mỗi ngày trước khi bán lẻ cá và trang sức.',
    quickMap: 'xom_cui',
    quickMapLabel: 'Về Thị Trấn',
  },
  {
    id: 'step_06',
    shortTitle: 'Quán xá',
    kicker: 'Nấu ăn',
    title: 'Quán Xá & Nấu ăn',
    lead: 'Tự tay đứng bếp, phục vụ thực khách và trang trí nhà hàng theo phong cách riêng của bạn.',
    spokenText:
      'Nếu thích nấu ăn, hãy bước thẳng vào Quán Xá có mái hình mũ đầu bếp, nằm ở hàng dưới bên trái bến đò. Tại đây bạn có thể tự nấu món, phục vụ thực khách để kiếm thêm xu cùng tiền típ. Bạn còn mua được tường, sàn và đồ trang trí quán tại Tiệm Nội Thất.',
    audioUrl: './audio/guide/step_06.mp3',
    action: 'serve_cloche',
    facts: [
      {
        label: 'Vị trí Quán Xá',
        value: 'Quán 1 tầng có mái hình mũ đầu bếp — hàng dưới Thị Trấn, bên trái Bến đò.',
        icon: MapPin,
      },
      {
        label: 'Cách kiếm Xu',
        value: 'Đi thẳng qua cửa quán để vào bếp, nấu món và bưng phục vụ khách để nhận Xu + tiền tip.',
        icon: UtensilsCrossed,
      },
      {
        label: 'Trang trí quán',
        value: 'Mua tường, sàn và đồ nội thất cho Quán Xá tại Tiệm Nội Thất (góc trên bên trái Thị Trấn).',
        icon: Sparkles,
      },
    ],
    tip: 'Trong lúc chờ thể lực câu cá hồi, ghé Quán Xá nấu vài món để tối ưu thu nhập Xu.',
    quickMap: 'xom_cui',
    quickMapLabel: 'Về Thị Trấn',
  },
  {
    id: 'step_07',
    shortTitle: 'Các shop',
    kicker: 'Mua sắm',
    title: 'Các Shop & Nâng cấp',
    lead: 'Bản đồ nhanh toàn bộ cửa hàng ở Thị Trấn, sắp xếp theo đúng hai dãy phố trên và dưới.',
    spokenText:
      'Thị Trấn có rất nhiều cửa hàng thú vị. Hàng trên từ trái sang phải gồm Tiệm Nội Thất, Trạm Thú Cưng, Đồ Chơi và Phụ Kiện, Tiệm Tóc Chị Hai và Tiệm Quần Áo Sài Gòn Tân Thời. Hàng dưới có Showroom Thú Cưỡi, Sanrio Store, Quầy Nâng Cấp và Cửa Hàng Sưu Tập tại tàu Thousand Sunny lô số sáu.',
    audioUrl: './audio/guide/step_07.mp3',
    action: 'idle',
    shopColumns: {
      upper: [
        { name: 'Tiệm Nội Thất', desc: 'Đồ trang trí Nhà riêng & Quán Xá' },
        { name: 'Trạm Thú Cưng', desc: 'Mua & chăm sóc thú cưng (spa, thuốc bổ)' },
        { name: 'Đồ Chơi & Phụ Kiện', desc: 'Balo, cánh, mũ, khăn & 24 mẫu kính' },
        { name: 'Tiệm Tóc Chị Hai', desc: 'Các kiểu tóc nam & nữ mới' },
        { name: 'Sài Gòn Tân Thời', desc: 'Quần áo lẻ & nguyên bộ trang phục' },
      ],
      lower: [
        { name: 'Showroom · Thú Cưỡi', desc: 'Mua & thử xe, thú cưỡi' },
        { name: 'Sanrio Store', desc: 'Cửa hàng đi vào trong với 4 quầy đồ Sanrio' },
        { name: 'Quầy Nâng Cấp', desc: 'Vật phẩm nâng cấp theo mùa (Hỏa Thần...)' },
        { name: 'Cửa Hàng Sưu Tập', desc: 'Tàu Thousand Sunny (Lô 6) · Set One Piece, Naruto' },
        { name: 'Lò Rèn & Quầy Cần Câu', desc: 'Đầu trái (mua cuốc/rèn) · Đầu phải (mua cần/bán cá)' },
      ],
    },
    tip: 'Sau khi mua đồ, mở Điện thoại → Trang phục / Thú cưng / Cưỡi / V.Phẩm Nâng cấp để mặc ngay.',
    quickMap: 'xom_cui',
    quickMapLabel: 'Về Thị Trấn',
  },
  {
    id: 'step_08',
    shortTitle: 'Điện thoại',
    kicker: 'Tiện ích & Bạn bè',
    title: 'Điện thoại, Nhà riêng & Kết bạn',
    lead: 'Quản lý tài khoản, nhận Giftcode, trang trí phòng riêng và giao lưu cùng mọi người trong thị trấn.',
    spokenText:
      'Cuối cùng, nhấn biểu tượng Điện thoại ở góc trên bên phải. Chạm vào ảnh đại diện để đổi tên, đổi mật khẩu, nhập Giftcode hoặc bật chế độ nhẹ máy. Bạn có thể Về Nhà để trang trí phòng, và chạm vào người chơi khác để gửi lì xì. Khi cần xem lại, cứ mở Điện thoại rồi chọn Hướng dẫn tính năng nhé!',
    audioUrl: './audio/guide/step_08.mp3',
    action: 'wave',
    facts: [
      {
        label: 'Hồ sơ cá nhân',
        value: 'Mở Điện thoại → chạm ảnh đại diện để đổi tên nhân vật, đổi mật khẩu, nhập Giftcode và bật chế độ nhẹ máy.',
        icon: Smartphone,
      },
      {
        label: 'Nhà riêng',
        value: 'Mở Bản đồ → Về Nhà, rồi nhấn biểu tượng Túi nội thất (góc trên trái) để bày trí phòng.',
        icon: Home,
      },
      {
        label: 'Giao lưu & Lì Xì',
        value: 'Chạm trực tiếp vào người chơi online khác để xem thông tin hoặc gửi Lì Xì Xu.',
        icon: Gift,
      },
      {
        label: 'Xem lại hướng dẫn',
        value: 'Mở bất cứ lúc nào tại Điện thoại → Hướng dẫn tính năng.',
        icon: BookOpen,
      },
    ],
    tip: 'Chúc bạn chơi vui tại DHT Town Online! Nhấn Bắt đầu chơi! để ra khám phá ngay.',
    quickMap: 'house',
    quickMapLabel: 'Về Nhà ngay',
  },
];

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function pickVietnameseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const viVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('vi'));
  if (!viVoices.length) return null;
  return (
    viVoices.find((v) => /google|hoaimy|linh/i.test(v.name)) ??
    viVoices.find((v) => v.lang.toLowerCase() === 'vi-vn') ??
    viVoices[0]
  );
}

export interface OnboardingGuideModalProps {
  characterName: string;
  avatarConfig: AvatarConfig;
  isFirstTime: boolean;
  activeMap: 'xom_cui' | 'desert' | 'house' | 'sanrio_store' | 'restaurant';
  onNavigateMap?: (map: GuideQuickMap) => void;
  onClose: () => void;
}

type PlaybackState = 'idle' | 'playing' | 'paused' | 'ended';
type AudioSourceKind = 'none' | 'mp3' | 'tts';

export const OnboardingGuideModal: React.FC<OnboardingGuideModalProps> = ({
  characterName,
  avatarConfig,
  isFirstTime,
  activeMap,
  onNavigateMap,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [muted, setMuted] = useState(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(readSavedAutoPlay);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [audioSource, setAudioSource] = useState<AudioSourceKind>('none');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const mutedRef = useRef(muted);
  const autoPlayRef = useRef(autoPlay);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  mutedRef.current = muted;
  autoPlayRef.current = autoPlay;

  const step = GUIDE_STEPS[stepIndex];
  const totalSteps = GUIDE_STEPS.length;
  const isLastStep = stepIndex === totalSteps - 1;

  const previewConfig = useMemo<AvatarConfig>(
    () => ({
      ...avatarConfig,
      name: '',
      view: 'front',
    }),
    [avatarConfig]
  );

  const stopAudio = useCallback((nextState: PlaybackState = 'idle') => {
    playTokenRef.current += 1;
    const existing = audioRef.current;
    if (existing) {
      existing.onended = null;
      existing.onerror = null;
      existing.ontimeupdate = null;
      existing.onloadedmetadata = null;
      existing.pause();
      existing.removeAttribute('src');
      existing.load();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors.
      }
    }
    setPlaybackState(nextState);
    setAudioSource('none');
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const speakWithBrowserTTS = useCallback((text: string, token: number) => {
    if (playTokenRef.current !== token) return;
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setVoiceUnavailable(true);
      setAudioSource('none');
      setPlaybackState('idle');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = 1;
      const chosen = pickVietnameseVoice();
      if (chosen) utterance.voice = chosen;
      utterance.onstart = () => {
        if (playTokenRef.current !== token) return;
        setVoiceUnavailable(false);
        setAutoplayBlocked(false);
        setAudioSource('tts');
        setPlaybackState('playing');
      };
      utterance.onend = () => {
        if (playTokenRef.current !== token) return;
        setPlaybackState('ended');
        setAudioSource('none');
      };
      utterance.onerror = () => {
        if (playTokenRef.current !== token) return;
        setVoiceUnavailable(true);
        setPlaybackState('idle');
        setAudioSource('none');
      };
      setAudioSource('tts');
      setPlaybackState('playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      if (playTokenRef.current !== token) return;
      setVoiceUnavailable(true);
      setAudioSource('none');
      setPlaybackState('idle');
    }
  }, []);

  const startStepAudio = useCallback(
    (index: number, forceUnmute = false) => {
      const target = GUIDE_STEPS[index];
      if (!target) return;
      stopAudio('idle');
      if (mutedRef.current && !forceUnmute) return;
      if (forceUnmute && mutedRef.current) {
        mutedRef.current = false;
        setMuted(false);
      }

      const token = ++playTokenRef.current;
      setAutoplayBlocked(false);
      setVoiceUnavailable(false);

      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = target.audioUrl;
      audioRef.current = audio;

      audio.onloadedmetadata = () => {
        if (playTokenRef.current !== token) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };

      audio.ontimeupdate = () => {
        if (playTokenRef.current !== token) return;
        setCurrentTime(audio.currentTime);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };

      audio.onended = () => {
        if (playTokenRef.current !== token) return;
        setPlaybackState('ended');
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setCurrentTime(audio.duration);
        }
      };

      audio.onerror = () => {
        if (playTokenRef.current !== token) return;
        audioRef.current = null;
        speakWithBrowserTTS(target.spokenText, token);
      };

      setAudioSource('mp3');
      setPlaybackState('playing');

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (playTokenRef.current !== token) return;
          const errName =
            typeof err === 'object' && err !== null && 'name' in err
              ? String((err as { name: unknown }).name)
              : '';
          if (errName === 'NotAllowedError') {
            setAutoplayBlocked(true);
            setPlaybackState('paused');
            return;
          }
          if (errName === 'AbortError') return;
          audioRef.current = null;
          speakWithBrowserTTS(target.spokenText, token);
        });
      }
    },
    [speakWithBrowserTTS, stopAudio]
  );

  // Auto-read opening chapter on mount and guarantee clean teardown on unmount.
  useEffect(() => {
    if (autoPlayRef.current && !mutedRef.current) {
      startStepAudio(0, false);
    }
    return () => {
      stopAudio('idle');
    };
  }, [startStepAudio, stopAudio]);

  // Keep mobile chapter tab and body scroll aligned with current chapter.
  useEffect(() => {
    contentScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    mobileTabRefs.current[stepIndex]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [stepIndex]);

  const goToStep = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSteps - 1, nextIndex));
      setStepIndex(clamped);
      setVisited((prev) => {
        if (prev.has(clamped)) return prev;
        const next = new Set(prev);
        next.add(clamped);
        return next;
      });
      setAutoplayBlocked(false);
      setVoiceUnavailable(false);
      if (autoPlayRef.current && !mutedRef.current) {
        startStepAudio(clamped, false);
      } else {
        stopAudio('idle');
      }
    },
    [startStepAudio, stopAudio, totalSteps]
  );

  const handleClose = useCallback(() => {
    stopAudio('idle');
    onClose();
  }, [onClose, stopAudio]);

  const handleTogglePlayPause = () => {
    if (muted) {
      startStepAudio(stepIndex, true);
      return;
    }
    if (playbackState === 'playing') {
      if (audioSource === 'mp3' && audioRef.current) {
        audioRef.current.pause();
        setPlaybackState('paused');
      } else {
        stopAudio('idle');
      }
      return;
    }
    if (
      playbackState === 'paused' &&
      audioSource === 'mp3' &&
      audioRef.current &&
      !audioRef.current.ended
    ) {
      const token = playTokenRef.current;
      const resumePromise = audioRef.current.play();
      setAutoplayBlocked(false);
      setPlaybackState('playing');
      if (resumePromise && typeof resumePromise.catch === 'function') {
        resumePromise.catch(() => {
          if (playTokenRef.current !== token) return;
          startStepAudio(stepIndex, true);
        });
      }
      return;
    }
    startStepAudio(stepIndex, true);
  };

  const handleToggleMute = () => {
    if (!muted) {
      mutedRef.current = true;
      setMuted(true);
      setAutoplayBlocked(false);
      stopAudio('idle');
    } else {
      mutedRef.current = false;
      setMuted(false);
      startStepAudio(stepIndex, true);
    }
  };

  const handleToggleAutoPlay = () => {
    const next = !autoPlay;
    autoPlayRef.current = next;
    setAutoPlay(next);
    saveAutoPlayPreference(next);
  };

  const handleQuickNavigate = (map: GuideQuickMap) => {
    stopAudio('idle');
    onNavigateMap?.(map);
  };

  // Capture-phase keyboard navigation so movement keys never leak to the world canvas behind.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        if (stepIndex < totalSteps - 1) goToStep(stepIndex + 1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        if (stepIndex > 0) goToStep(stepIndex - 1);
        return;
      }
      const lower = e.key.toLowerCase();
      if (
        lower === 'w' ||
        lower === 'a' ||
        lower === 's' ||
        lower === 'd' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === ' '
      ) {
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [goToStep, handleClose, stepIndex, totalSteps]);

  const progressPct =
    audioSource === 'mp3' && duration > 0
      ? Math.max(0, Math.min(100, (currentTime / duration) * 100))
      : 0;

  const trimmedName = characterName.trim();
  const displayLead =
    stepIndex === 0 && trimmedName
      ? `Chào mừng ${trimmedName} đến với DHT Town Online! Nắm nhanh cách đi lại và chuyển bản đồ để bắt đầu kiếm Xu ngay.`
      : step.lead;

  const playButtonLabel =
    playbackState === 'playing'
      ? 'Tạm dừng'
      : playbackState === 'ended'
        ? 'Nghe lại'
        : playbackState === 'paused' && currentTime > 0 && !muted
          ? 'Tiếp tục'
          : 'Nghe giọng nói';

  const showQuickMapButton =
    Boolean(step.quickMap) &&
    Boolean(onNavigateMap) &&
    step.quickMap !== activeMap;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F150D]/60 backdrop-blur-[2px] p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-guide-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[min(94dvh,600px)] rounded-[22px] bg-[#FDF6E9] border-2 border-[#C8AE86] shadow-[0_24px_60px_rgba(28,18,9,0.46)] overflow-hidden flex flex-col text-[#3B2514]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top botanical header */}
        <header className="shrink-0 bg-gradient-to-r from-[#245943] via-[#2F6E52] to-[#235449] border-b border-[#1C4634] px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FEF9C3]/15 border border-[#FEF9C3]/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-[18px] h-[18px] text-[#FEF9C3]" />
            </div>
            <div className="min-w-0">
              <h2
                id="onboarding-guide-title"
                className="font-display text-[15px] sm:text-lg font-extrabold text-[#FEF9C3] leading-tight truncate"
              >
                Hướng dẫn tính năng
              </h2>
              <p className="text-[11px] sm:text-xs font-semibold text-[#D8F3DC] leading-tight truncate">
                {isFirstTime && trimmedName
                  ? `Chào mừng ${trimmedName} · ${totalSteps} mục cơ bản`
                  : `Cẩm nang DHT Town · ${totalSteps} mục cơ bản`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Bật giọng đọc' : 'Tắt giọng đọc'}
              aria-pressed={muted}
              title={muted ? 'Bật giọng đọc' : 'Tắt giọng đọc'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-[#FEF9C3] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FEF08A]"
            >
              {muted ? <VolumeX className="w-[18px] h-[18px]" /> : <Volume2 className="w-[18px] h-[18px]" />}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng hướng dẫn"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-[#FEF9C3] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FEF08A]"
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>
        </header>

        {/* Compact horizontal chapter strip on mobile */}
        <nav
          aria-label="Danh sách mục hướng dẫn"
          className="md:hidden shrink-0 bg-[#F4E9D4] border-b border-[#E5D4B8] px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto"
        >
          {GUIDE_STEPS.map((item, idx) => {
            const active = idx === stepIndex;
            const seen = visited.has(idx);
            return (
              <button
                key={item.id}
                ref={(el) => {
                  mobileTabRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => goToStep(idx)}
                aria-current={active ? 'step' : undefined}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52] ${
                  active
                    ? 'bg-[#2F6E52] text-[#FFFDF5]'
                    : 'text-[#5A3E28] hover:bg-[#EBDCC3]'
                }`}
              >
                <span className="font-mono-num text-[11px] opacity-85">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item.shortTitle}</span>
                {seen && !active && <Check className="w-3 h-3 text-[#2F6E52]" />}
              </button>
            );
          })}
        </nav>

        {/* Main 2-column body */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Desktop sidebar chapter list */}
          <aside
            aria-label="Danh sách mục hướng dẫn"
            className="hidden md:flex md:w-[218px] shrink-0 flex-col bg-[#F5EBDA] border-r border-[#E5D4B8] p-2.5 gap-1 overflow-y-auto"
          >
            {GUIDE_STEPS.map((item, idx) => {
              const active = idx === stepIndex;
              const seen = visited.has(idx);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToStep(idx)}
                  aria-current={active ? 'step' : undefined}
                  className={`min-h-[42px] px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52] ${
                    active
                      ? 'bg-[#2F6E52] text-[#FFFDF5] shadow-[0_3px_10px_rgba(36,89,67,0.22)]'
                      : 'text-[#4D3420] hover:bg-[#EBDCC3]'
                  }`}
                >
                  <span
                    className={`font-mono-num text-[11px] font-bold w-5 shrink-0 ${
                      active ? 'text-[#FEF08A]' : 'text-[#876548]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] font-extrabold leading-tight flex-1 truncate">
                    {item.shortTitle}
                  </span>
                  {seen && !active && (
                    <Check className="w-3.5 h-3.5 text-[#2F6E52] shrink-0" />
                  )}
                </button>
              );
            })}
          </aside>

          {/* Active chapter content */}
          <div
            ref={contentScrollRef}
            className="flex-1 min-w-0 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-5"
          >
            {/* Intro row with live player avatar */}
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="w-[70px] h-[84px] sm:w-[84px] sm:h-[98px] shrink-0 rounded-2xl bg-gradient-to-b from-[#E4F2EA] to-[#F1E4CD] border border-[#D8C3A0] flex items-end justify-center overflow-hidden"
                aria-hidden="true"
              >
                <AvatarCanvas
                  config={previewConfig}
                  scale={0.6}
                  action={step.action}
                  className="pixelated translate-y-1.5"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#2F6E52]">
                  <span className="font-mono-num">
                    Mục {String(stepIndex + 1).padStart(2, '0')}/{String(totalSteps).padStart(2, '0')}
                  </span>
                  {' · '}
                  {step.kicker}
                </p>
                <h3 className="font-display text-lg sm:text-[22px] font-extrabold text-[#331F12] leading-tight mt-0.5">
                  {step.title}
                </h3>
                <p className="text-[13px] sm:text-sm leading-relaxed text-[#5A3E28] mt-1">
                  {displayLead}
                </p>
              </div>
            </div>

            {/* Vietnamese voice narration bar */}
            <div className="mt-3.5 sm:mt-4 py-2.5 border-y border-[#E5D4B8] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#2F6E52] hover:bg-[#245740] active:scale-[0.98] text-[#FFFDF5] text-xs sm:text-[13px] font-extrabold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C26A2D]"
                >
                  {playbackState === 'playing' ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : playbackState === 'ended' ? (
                    <RotateCcw className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>{playButtonLabel}</span>
                </button>

                {audioSource === 'mp3' && duration > 0 && (
                  <div className="flex items-center gap-2 min-w-0">
                    <svg
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      className="w-16 sm:w-24 h-1.5 rounded-full overflow-hidden shrink-0"
                      aria-hidden="true"
                    >
                      <rect x="0" y="0" width="100" height="6" rx="3" fill="#E5D4B8" />
                      <rect
                        x="0"
                        y="0"
                        width={progressPct}
                        height="6"
                        rx="3"
                        fill="#2F6E52"
                      />
                    </svg>
                    <span className="font-mono-num text-[11px] sm:text-xs font-bold text-[#6E5037] whitespace-nowrap">
                      {formatSeconds(currentTime)} / {formatSeconds(duration)}
                    </span>
                  </div>
                )}

                {audioSource === 'tts' && playbackState === 'playing' && (
                  <span className="text-xs font-semibold text-[#6E5037] whitespace-nowrap">
                    Đang đọc tiếng Việt
                  </span>
                )}

                {muted && (
                  <span className="text-xs font-semibold text-[#7A5B40] whitespace-nowrap">
                    Đang tắt tiếng
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleToggleAutoPlay}
                aria-pressed={autoPlay}
                className="min-h-[36px] px-2.5 rounded-lg hover:bg-[#EFE2CA] text-xs font-bold text-[#5A3E28] flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52]"
              >
                <span
                  aria-hidden="true"
                  className={`w-8 h-[18px] rounded-full p-0.5 flex items-center transition-colors ${
                    autoPlay ? 'bg-[#2F6E52] justify-end' : 'bg-[#D0BA97] justify-start'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#FFFDF8] shadow-xs" />
                </span>
                <span>Tự động đọc</span>
              </button>

              {autoplayBlocked && !muted && (
                <p className="w-full text-xs font-semibold text-[#9A4E12]">
                  Trình duyệt đang chặn tự phát âm thanh · Nhấn{' '}
                  <button
                    type="button"
                    onClick={() => startStepAudio(stepIndex, true)}
                    className="underline font-extrabold hover:text-[#6E3508]"
                  >
                    Nghe giọng nói
                  </button>{' '}
                  để bắt đầu.
                </p>
              )}

              {voiceUnavailable && (
                <p className="w-full text-xs font-semibold text-[#7A5B40]">
                  Thiết bị chưa hỗ trợ phát giọng đọc, bạn có thể xem hướng dẫn chi tiết ngay bên dưới.
                </p>
              )}
            </div>

            {/* Key facts list or 2-column shop directory */}
            {step.facts && (
              <dl className="mt-3 sm:mt-3.5 divide-y divide-[#EADBC2]">
                {step.facts.map((fact) => {
                  const Icon = fact.icon;
                  return (
                    <div
                      key={fact.label}
                      className="py-2.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4"
                    >
                      <dt className="sm:w-[168px] shrink-0 text-xs sm:text-[13px] font-extrabold text-[#3B2514] flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-[#2F6E52] shrink-0" />
                        <span>{fact.label}</span>
                      </dt>
                      <dd className="text-[13px] sm:text-sm leading-snug text-[#4E3522]">
                        {fact.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}

            {step.shopColumns && (
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#2F6E52] flex items-center gap-1.5 pb-1.5 border-b border-[#DFCCA9]">
                    <Store className="w-3.5 h-3.5 shrink-0" />
                    <span>Hàng trên (trái → phải)</span>
                  </h4>
                  <ul className="divide-y divide-[#EDE0C8]">
                    {step.shopColumns.upper.map((shop) => (
                      <li key={shop.name} className="py-2">
                        <p className="text-[13px] font-extrabold text-[#3B2514] leading-tight">
                          {shop.name}
                        </p>
                        <p className="text-xs text-[#5E422B] mt-0.5 leading-snug">
                          {shop.desc}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#2F6E52] flex items-center gap-1.5 pb-1.5 border-b border-[#DFCCA9]">
                    <Store className="w-3.5 h-3.5 shrink-0" />
                    <span>Hàng dưới</span>
                  </h4>
                  <ul className="divide-y divide-[#EDE0C8]">
                    {step.shopColumns.lower.map((shop) => (
                      <li key={shop.name} className="py-2">
                        <p className="text-[13px] font-extrabold text-[#3B2514] leading-tight">
                          {shop.name}
                        </p>
                        <p className="text-xs text-[#5E422B] mt-0.5 leading-snug">
                          {shop.desc}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Tip + optional quick-jump destination */}
            <div className="mt-3.5 pt-3 border-t border-[#EADBC2] flex flex-wrap items-center justify-between gap-2.5">
              <p className="text-xs sm:text-[13px] leading-snug text-[#5A3E28] flex-1 min-w-[200px]">
                <span className="font-extrabold text-[#9A4E12]">Mẹo: </span>
                {step.tip}
              </p>

              {showQuickMapButton && step.quickMap && step.quickMapLabel && (
                <button
                  type="button"
                  onClick={() => handleQuickNavigate(step.quickMap!)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] active:scale-[0.98] border border-[#E2B55A] text-[#5C3409] text-xs sm:text-[13px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#C26A2D]"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{step.quickMapLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer navigation */}
        <footer className="shrink-0 bg-[#F4E9D4] border-t border-[#E5D4B8] px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goToStep(stepIndex - 1)}
            disabled={stepIndex === 0}
            className="min-h-[40px] px-3 sm:px-4 rounded-xl border border-[#D4BC96] bg-[#FDF6E9] hover:bg-[#EFE2CA] disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] text-[#4A321F] text-xs sm:text-sm font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>

          <span className="font-mono-num text-xs sm:text-sm font-extrabold text-[#6E5037]">
            {stepIndex + 1} / {totalSteps}
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isFirstTime && !isLastStep && (
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[40px] px-2.5 sm:px-3 rounded-xl hover:bg-[#EBDCC3] text-xs sm:text-sm font-bold text-[#6E5037] hover:text-[#331F12] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52]"
              >
                Bỏ qua
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLastStep ? handleClose() : goToStep(stepIndex + 1))}
              className="min-h-[40px] px-4 sm:px-5 rounded-xl bg-[#C26A2D] hover:bg-[#A6551E] active:scale-[0.98] text-[#FFFDF8] text-xs sm:text-sm font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 shadow-[0_3px_10px_rgba(166,85,30,0.25)] transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6E52]"
            >
              <span>{isLastStep ? 'Bắt đầu chơi!' : 'Tiếp theo'}</span>
              {!isLastStep && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
