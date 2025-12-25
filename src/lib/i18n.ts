export const supportedLocales = ["th", "en", "ko", "zh", "ja"] as const;
export type Locale = (typeof supportedLocales)[number];

export const LANG_COOKIE_NAME = "checkin_lang";

export const localeLabels: Record<Locale, { short: string; label: string; flag: string }> = {
  th: { short: "TH", label: "ไทย", flag: "🇹🇭" },
  en: { short: "EN", label: "English", flag: "🇬🇧" },
  ko: { short: "KO", label: "한국어", flag: "🇰🇷" },
  zh: { short: "ZH", label: "中文", flag: "🇨🇳" },
  ja: { short: "JA", label: "日本語", flag: "🇯🇵" },
};

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (supportedLocales as readonly string[]).includes(value);
}

type Dict = Record<string, string>;

const dict: Record<Locale, Dict> = {
  en: {
    "home.title": "Find your stay",
    "home.subtitle": "Simple search, clear pricing, no surprises.",
    "home.tripProfile": "Trip profile (optional)",
    "home.recommended": "Recommended for you",
    "home.viewAll": "View all",

    "field.city": "City",
    "field.checkIn": "Check-in",
    "field.checkOut": "Check-out",
    "field.guests": "Guests",
    "field.budgetNight": "Budget / night",

    "cta.search": "Search",
    "cta.update": "Update",

    "search.subtitle": "Select a place to see details and pricing.",
    "search.sort": "Sort",
    "search.filter": "Filter",
    "search.map": "Map",
    "search.sort.recommended": "Recommended",
    "search.sort.priceLow": "Price: low to high",
    "search.sort.rating": "Rating",
    "search.filter.budget": "Budget",
    "search.filter.guests": "Guests",
    "search.pricePerNight": "Price per night",

    "property.why": "Why we recommend this place",

    "booking.perNight": "/ night",
    "booking.includesTaxes": "Includes taxes",
    "booking.total": "Total",
    "booking.nights": "Nights",
    "booking.bookNow": "Book now",
    "booking.secureTitle": "Secure checkout",
    "booking.secureHint": "Encrypted connection • Trusted payment provider",

    "trip.title": "Trip profile",
    "trip.subtitle": "Optional preferences used to pre-fill your search.",
    "trip.defaultCity": "Default city",
    "trip.tripLength": "Trip length",
    "trip.walkability": "Walkability preference",
    "trip.tripLength.1_2": "1–2 nights",
    "trip.tripLength.3_4": "3–4 nights",
    "trip.tripLength.5_7": "5–7 nights",
    "trip.walkability.high": "High",
    "trip.walkability.medium": "Medium",
    "trip.walkability.low": "Low",
    "trip.save": "Save",
    "trip.reset": "Reset",
    "trip.savedDevice": "Saved on this device",
    "trip.updated": "Last updated",

    "choice.chooseCity": "Choose a city",
  },
  th: {
    "home.title": "ค้นหาที่พัก",
    "home.subtitle": "ค้นหาง่าย ราคาชัด ไม่มีค่าใช้จ่ายแอบแฝง",
    "home.tripProfile": "โปรไฟล์ทริป (ไม่บังคับ)",
    "home.recommended": "แนะนำสำหรับคุณ",
    "home.viewAll": "ดูทั้งหมด",

    "field.city": "เมือง",
    "field.checkIn": "เช็คอิน",
    "field.checkOut": "เช็คเอาท์",
    "field.guests": "ผู้เข้าพัก",
    "field.budgetNight": "งบ / คืน",

    "cta.search": "ค้นหา",
    "cta.update": "อัปเดต",

    "search.subtitle": "เลือกที่พักเพื่อดูรายละเอียดและราคา",
    "search.sort": "เรียง",
    "search.filter": "ตัวกรอง",
    "search.map": "แผนที่",
    "search.sort.recommended": "แนะนำ",
    "search.sort.priceLow": "ราคา: ต่ำไปสูง",
    "search.sort.rating": "คะแนน",
    "search.filter.budget": "งบประมาณ",
    "search.filter.guests": "ผู้เข้าพัก",
    "search.pricePerNight": "ราคา / คืน",

    "property.why": "เหตุผลที่เราแนะนำ",

    "booking.perNight": "/ คืน",
    "booking.includesTaxes": "รวมภาษีแล้ว",
    "booking.total": "รวมทั้งหมด",
    "booking.nights": "จำนวนคืน",
    "booking.bookNow": "จองเลย",
    "booking.secureTitle": "ชำระเงินปลอดภัย",
    "booking.secureHint": "การเชื่อมต่อเข้ารหัส • ผู้ให้บริการชำระเงินที่เชื่อถือได้",

    "trip.title": "โปรไฟล์ทริป",
    "trip.subtitle": "ตั้งค่าเพื่อกรอกค่าเริ่มต้นตอนค้นหา",
    "trip.defaultCity": "เมืองเริ่มต้น",
    "trip.tripLength": "ระยะเวลา",
    "trip.walkability": "ความสะดวกในการเดิน",
    "trip.tripLength.1_2": "1–2 คืน",
    "trip.tripLength.3_4": "3–4 คืน",
    "trip.tripLength.5_7": "5–7 คืน",
    "trip.walkability.high": "สูง",
    "trip.walkability.medium": "ปานกลาง",
    "trip.walkability.low": "ต่ำ",
    "trip.save": "บันทึก",
    "trip.reset": "รีเซ็ต",
    "trip.savedDevice": "บันทึกบนอุปกรณ์นี้",
    "trip.updated": "อัปเดตล่าสุด",

    "choice.chooseCity": "เลือกเมือง",
  },
  ko: {
    "home.title": "숙소 찾기",
    "home.subtitle": "간단한 검색, 명확한 가격, 추가 비용 없음.",
    "home.tripProfile": "여행 프로필(선택)",
    "home.recommended": "추천",
    "home.viewAll": "전체 보기",

    "field.city": "도시",
    "field.checkIn": "체크인",
    "field.checkOut": "체크아웃",
    "field.guests": "인원",
    "field.budgetNight": "1박 예산",

    "cta.search": "검색",
    "cta.update": "업데이트",

    "search.subtitle": "숙소를 선택해 상세와 가격을 확인하세요.",
    "search.sort": "정렬",
    "search.filter": "필터",
    "search.map": "지도",
    "search.sort.recommended": "추천",
    "search.sort.priceLow": "가격 낮은 순",
    "search.sort.rating": "평점",
    "search.filter.budget": "예산",
    "search.filter.guests": "인원",
    "search.pricePerNight": "1박 요금",

    "property.why": "추천 이유",

    "booking.perNight": "/박",
    "booking.includesTaxes": "세금 포함",
    "booking.total": "총액",
    "booking.nights": "숙박",
    "booking.bookNow": "예약하기",
    "booking.secureTitle": "안전한 결제",
    "booking.secureHint": "암호화 연결 • 신뢰할 수 있는 결제 제공업체",

    "trip.title": "여행 프로필",
    "trip.subtitle": "검색 기본값을 설정합니다.",
    "trip.defaultCity": "기본 도시",
    "trip.tripLength": "여행 기간",
    "trip.walkability": "도보 선호",
    "trip.tripLength.1_2": "1–2박",
    "trip.tripLength.3_4": "3–4박",
    "trip.tripLength.5_7": "5–7박",
    "trip.walkability.high": "높음",
    "trip.walkability.medium": "보통",
    "trip.walkability.low": "낮음",
    "trip.save": "저장",
    "trip.reset": "초기화",
    "trip.savedDevice": "이 기기에 저장됨",
    "trip.updated": "최근 업데이트",

    "choice.chooseCity": "도시 선택",
  },
  zh: {
    "home.title": "查找住宿",
    "home.subtitle": "搜索简单，价格清晰，无隐藏费用。",
    "home.tripProfile": "行程偏好（可选）",
    "home.recommended": "为你推荐",
    "home.viewAll": "查看全部",

    "field.city": "城市",
    "field.checkIn": "入住",
    "field.checkOut": "退房",
    "field.guests": "人数",
    "field.budgetNight": "每晚预算",

    "cta.search": "搜索",
    "cta.update": "更新",

    "search.subtitle": "选择住宿以查看详情与价格。",
    "search.sort": "排序",
    "search.filter": "筛选",
    "search.map": "地图",
    "search.sort.recommended": "推荐",
    "search.sort.priceLow": "价格从低到高",
    "search.sort.rating": "评分",
    "search.filter.budget": "预算",
    "search.filter.guests": "人数",
    "search.pricePerNight": "每晚价格",

    "property.why": "推荐理由",

    "booking.perNight": "/晚",
    "booking.includesTaxes": "含税",
    "booking.total": "总计",
    "booking.nights": "晚数",
    "booking.bookNow": "立即预订",
    "booking.secureTitle": "安全结账",
    "booking.secureHint": "加密连接 • 可信支付服务",

    "trip.title": "行程偏好",
    "trip.subtitle": "用于预填你的搜索条件。",
    "trip.defaultCity": "默认城市",
    "trip.tripLength": "行程长度",
    "trip.walkability": "步行偏好",
    "trip.tripLength.1_2": "1–2 晚",
    "trip.tripLength.3_4": "3–4 晚",
    "trip.tripLength.5_7": "5–7 晚",
    "trip.walkability.high": "高",
    "trip.walkability.medium": "中",
    "trip.walkability.low": "低",
    "trip.save": "保存",
    "trip.reset": "重置",
    "trip.savedDevice": "已保存在本设备",
    "trip.updated": "最近更新",

    "choice.chooseCity": "选择城市",
  },
  ja: {
    "home.title": "宿を探す",
    "home.subtitle": "シンプル検索、明確な料金、追加費用なし。",
    "home.tripProfile": "旅行プロフィール（任意）",
    "home.recommended": "おすすめ",
    "home.viewAll": "すべて見る",

    "field.city": "都市",
    "field.checkIn": "チェックイン",
    "field.checkOut": "チェックアウト",
    "field.guests": "人数",
    "field.budgetNight": "1泊の予算",

    "cta.search": "検索",
    "cta.update": "更新",

    "search.subtitle": "宿を選んで詳細と料金を確認してください。",
    "search.sort": "並び替え",
    "search.filter": "絞り込み",
    "search.map": "地図",
    "search.sort.recommended": "おすすめ",
    "search.sort.priceLow": "料金が安い順",
    "search.sort.rating": "評価",
    "search.filter.budget": "予算",
    "search.filter.guests": "人数",
    "search.pricePerNight": "1泊あたり",

    "property.why": "おすすめの理由",

    "booking.perNight": "/泊",
    "booking.includesTaxes": "税金込み",
    "booking.total": "合計",
    "booking.nights": "泊数",
    "booking.bookNow": "予約する",
    "booking.secureTitle": "安全なお支払い",
    "booking.secureHint": "暗号化接続 • 信頼できる決済プロバイダー",

    "trip.title": "旅行プロフィール",
    "trip.subtitle": "検索条件の初期値を設定します。",
    "trip.defaultCity": "既定の都市",
    "trip.tripLength": "旅行日数",
    "trip.walkability": "歩きやすさの希望",
    "trip.tripLength.1_2": "1–2泊",
    "trip.tripLength.3_4": "3–4泊",
    "trip.tripLength.5_7": "5–7泊",
    "trip.walkability.high": "高",
    "trip.walkability.medium": "中",
    "trip.walkability.low": "低",
    "trip.save": "保存",
    "trip.reset": "リセット",
    "trip.savedDevice": "この端末に保存",
    "trip.updated": "最終更新",

    "choice.chooseCity": "都市を選択",
  },
};

export function t(locale: Locale, key: string): string {
  return dict[locale]?.[key] ?? dict.en[key] ?? key;
}
