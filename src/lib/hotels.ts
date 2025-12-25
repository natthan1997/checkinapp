export type Hotel = {
  id: string;
  name: string;
  location: string;
  rating: number;
  pricePerNight: number;
  matchReason?: string[];
  recommendations: string[];
  images: string[];
};

export const hotels: Hotel[] = [
  {
    id: "cmx-oldcity-01",
    name: "Old City Courtyard",
    location: "Old City, Chiang Mai",
    rating: 4.7,
    pricePerNight: 1690,
    matchReason: ["ดีสำหรับเดินเที่ยว คาเฟ่ และวัดในเมือง"],
    recommendations: [
      "เดินทางไปโซนคูเมืองได้ง่าย",
      "บรรยากาศสงบ เหมาะกับพักผ่อน",
      "คะแนนความสะอาดสม่ำเสมอ",
    ],
    images: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "cmx-nimman-02",
    name: "Nimman Studio Stay",
    location: "Nimman, Chiang Mai",
    rating: 4.6,
    pricePerNight: 2090,
    matchReason: ["ใกล้คาเฟ่และร้านอาหาร เดินสนุก"],
    recommendations: [
      "โซนยอดนิยมสำหรับสายคาเฟ่",
      "เดินทางไปแหล่งช้อปปิ้งสะดวก",
      "เหมาะกับทริป 3–4 คืน",
    ],
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "cmx-santitham-03",
    name: "Santitham Value Hotel",
    location: "Santitham, Chiang Mai",
    rating: 4.4,
    pricePerNight: 1290,
    matchReason: ["คุ้มค่า เหมาะกับงบประหยัด"],
    recommendations: [
      "ราคาเข้าถึงง่าย",
      "เดินทางเข้าเมืองไม่ยาก",
      "เหมาะกับสายเที่ยวทั้งวัน",
    ],
    images: [
      "https://images.unsplash.com/photo-1551776235-dde6d482980b?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1541971875076-8f970d573be6?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "cmx-riverside-04",
    name: "Riverside Calm",
    location: "Riverside, Chiang Mai",
    rating: 4.5,
    pricePerNight: 2390,
    matchReason: ["บรรยากาศดี เหมาะกับพักผ่อน"],
    recommendations: [
      "วิวและโซนเดินเล่นชิลๆ",
      "เหมาะกับคู่รักหรือพักผ่อน",
      "มาตรฐานการบริการดี",
    ],
    images: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "cmx-airport-05",
    name: "Airport Easy Stay",
    location: "Near Airport, Chiang Mai",
    rating: 4.3,
    pricePerNight: 1490,
    matchReason: ["เหมาะกับไฟลท์เช้า/มาถึงดึก เดินทางง่าย"],
    recommendations: [
      "ไปสนามบินสะดวก",
      "เหมาะกับทริปสั้น 1–2 คืน",
      "เช็คอินง่าย",
    ],
    images: [
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "cmx-mountain-06",
    name: "Mountain View Retreat",
    location: "Mae Rim, Chiang Mai",
    rating: 4.6,
    pricePerNight: 2790,
    matchReason: ["หนีเมือง พักผ่อน วิวธรรมชาติ"],
    recommendations: [
      "เหมาะกับสายธรรมชาติ",
      "บรรยากาศเงียบ",
      "เหมาะกับทริป 5–7 คืน",
    ],
    images: [
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1551776235-dde6d482980b?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1541971875076-8f970d573be6?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "bkk-riverline-01",
    name: "Riverline Hotel",
    location: "Bang Rak, Bangkok",
    rating: 4.6,
    pricePerNight: 2190,
    matchReason: ["Good match for a 3–4 day trip"],
    recommendations: [
      "Fast check-in average under 5 minutes",
      "Walkable area with consistent reviews",
      "Reliable Wi‑Fi reported in recent stays",
    ],
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "bkk-sukhumvit-02",
    name: "Sukhumvit Square Stay",
    location: "Sukhumvit, Bangkok",
    rating: 4.4,
    pricePerNight: 1890,
    matchReason: ["Near transit and late check-in"],
    recommendations: [
      "5-minute walk to BTS station",
      "Sound insulation noted in recent reviews",
      "24-hour front desk coverage",
    ],
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1541971875076-8f970d573be6?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "bkk-oldtown-03",
    name: "Old Town Residence",
    location: "Phra Nakhon, Bangkok",
    rating: 4.2,
    pricePerNight: 1490,
    matchReason: ["Stable ratings across recent months"],
    recommendations: [
      "Consistent cleanliness scores",
      "Good match for short city breaks",
      "Straightforward transport options",
    ],
    images: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
  {
    id: "bkk-silom-04",
    name: "Silom City Hotel",
    location: "Silom, Bangkok",
    rating: 4.5,
    pricePerNight: 2590,
    recommendations: [
      "Check-in support during peak hours",
      "Good review volume for the area",
      "Practical rooms for business trips",
    ],
    images: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1551776235-dde6d482980b?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=compress&fit=crop&w=1200&q=80&fm=jpg",
    ],
  },
];
