import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Coffee,
  Laptop,
  Lock,
  MessageCircle,
  Package,
  Receipt,
  ShoppingCart,
  Star,
  Store,
  TrendingUp,
  Volume2,
  Wrench,
} from 'lucide-react';
import { formatRupiah, getJobRankInfo, isFreeBuyActive, scaleJobPay } from '../engine';
import type { GameState, JobKey } from '../types';
import { BaristaCafe3D } from './BaristaCafe3D';
import {
  FreelanceDesk3D,
  type FreelanceExportOption,
  type FreelanceGradeOption,
  type FreelanceLayoutOption,
} from './FreelanceDesk3D';
import { KurirRoad3D } from './KurirRoad3D';
import { Minimarket3D, type MinimarketItemDef } from './Minimarket3D';
import { NgojekRoad3D } from './NgojekRoad3D';
import { Warung3D } from './Warung3D';

interface KerjaTabProps {
  state: GameState;
  onJobComplete: (params: {
    jobKey: JobKey;
    title: string;
    money: number;
    energyCost: number;
    batteryCost: number;
    quotaCost: number;
    minutes: number;
    overthinkDelta?: number;
    reputationDelta?: number;
    fridgeFoodDelta?: number;
    isFoodDelivery?: boolean;
  }) => void;
  onPayExpense: (title: string, amount: number, repDelta?: number) => boolean;
  onBanOjol: () => void;
  onClientBlocked: () => void;
  onAdvanceWorkTime: (minutes: number, noteTitle?: string, noteBody?: string) => void;
  onHornSound: () => void;
}

type JobMode = 'menu' | 'ngojek' | 'freelance' | 'warung' | 'barista' | 'kasir' | 'kurir';
type NgojekPhase =
  | 'searching'
  | 'offer'
  | 'missed'
  | 'pickup'
  | 'queueing'
  | 'dropoff'
  | 'breakdown'
  | 'done';
type NgojekOrderKind = 'ride' | 'food';
type NgojekFilter = 'all' | 'ride' | 'food';
type RoadEvent = 'clear' | 'rain' | 'jam' | 'chatty';
type FreelanceTaskType = 'desain' | 'edit';
type FreelancePhase = 'typing' | 'offer' | 'rejected' | 'work' | 'angry' | 'paid';

interface FoodOrderPreset {
  resto: string;
  items: string;
  dropoff: string;
  basePay: number;
}

const FOOD_ORDER_PRESETS: FoodOrderPreset[] = [
  {
    resto: 'Ayam Geprek Mas Adit',
    items: '2x Geprek Keju + 2x Es Teh Jumbo',
    dropoff: 'Kos Mawar Kamar 04',
    basePay: 30000,
  },
  {
    resto: 'Bakmi Jowo Bu Sri',
    items: '1x Bakmi Godog Spesial + Jeruk Hangat',
    dropoff: 'Apartemen Melati Tower B',
    basePay: 34000,
  },
  {
    resto: 'Kopi Kenangan Rindu',
    items: '2x Es Kopi Susu Aren + 1x Croissant',
    dropoff: 'Kantor Creative Hub Lt. 3',
    basePay: 32000,
  },
  {
    resto: 'Martabak Pecenongan 78',
    items: '1x Martabak Coklat Keju Kacang + Thai Tea',
    dropoff: 'Rumah Blok D No. 11',
    basePay: 36000,
  },
];

const QUEUE_STATUS_TEXT: Record<number, string> = {
  4: 'Kasir lagi input pesananmu ke sistem dapur...',
  3: 'Koki lagi masak pesanan & racik minuman...',
  2: 'Pesanan lagi dibungkus & disegel plastik aman...',
  1: 'Tinggal cek struk & masukin ke tas thermal!',
};

const PASSENGER_LINES = [
  'Kak buruan dikit ya, udah telat masuk kelas nih!',
  'Lewat jalan tikus aja kak biar gak kena lampu merah.',
  'Santai aja kak bawanya, saya gak buru-buru kok.',
  'Kak, kalau ujan berteduh bentar gapapa ya.',
];

const FOOD_CUSTOMER_LINES = [
  'Makasih banyak ya kak udah sabar ngantri di restonya!',
  'Jangan lupa sambalnya dipisah ya kak, nanti ku kasih bintang 5!',
  'Hati-hati di jalan kak, es tehnya jangan sampai tumpah ya.',
];

const CHATTY_LINES = [
  'Kakak udah narik dari jam berapa? Ramai gak hari ini?',
  'Tadi saya abis diputusin lewat chat doang, sakit tapi yaudahlah ya...',
  'Di daerah sini bakso yang enak sebelah mana ya kak?',
];

const DESIGN_PALETTES = [
  {
    name: 'Pastel Kopi',
    target: ['#F5E6CA', '#D4A373', '#6F4E37'],
    swatches: ['#F5E6CA', '#D4A373', '#6F4E37', '#EF4444', '#2563EB', '#10B981'],
  },
  {
    name: 'Matcha Fresh',
    target: ['#ECFDF5', '#84CC16', '#365314'],
    swatches: ['#ECFDF5', '#84CC16', '#365314', '#EC4899', '#F59E0B', '#6366F1'],
  },
];

const LAYOUT_LIST: FreelanceLayoutOption[] = [
  'Minimalis Clean',
  'Bold Neon Promo',
  'Estetik Hangat',
];

const STICKER_PAIRS: string[][] = [
  ['Gratis Ongkir', 'Best Seller'],
  ['Promo Gajian', 'Limited Edition'],
];

const GRADE_LIST: FreelanceGradeOption[] = ['Warm Cozy', 'Neon Pop', 'Crisp Daylight'];
const EXPORT_LIST: FreelanceExportOption[] = [
  'IG Story 9:16',
  'Feed Poster 4:5',
  'Banner Web 16:9',
];

const SHELF_ITEMS = [
  { id: 'mie', label: 'Mie Instan', icon: '🍜' },
  { id: 'kopi', label: 'Kopi Sachet', icon: '☕' },
  { id: 'teh', label: 'Es Teh', icon: '🥤' },
  { id: 'roti', label: 'Roti Sobek', icon: '🍞' },
  { id: 'telor', label: 'Telor', icon: '🥚' },
  { id: 'air', label: 'Air Mineral', icon: '💧' },
];

const BARISTA_RECIPES = [
  { name: 'Es Kopi Susu Aren', steps: ['biji', 'susu', 'es', 'shaker'] },
  { name: 'Iced Caramel Latte', steps: ['biji', 'susu', 'es', 'shaker'] },
  { name: 'Cold Brew Creamy', steps: ['biji', 'susu', 'es', 'shaker'] },
];

const BARISTA_STEPS = [
  { id: 'biji', label: 'Biji Kopi', icon: '🫘' },
  { id: 'susu', label: 'Susu Segar', icon: '🥛' },
  { id: 'es', label: 'Es Batu', icon: '🧊' },
  { id: 'shaker', label: 'Shaker', icon: '🥤' },
];

const MINIMARKET_ITEMS: MinimarketItemDef[] = [
  { id: 'snack', label: 'Chitato', icon: '🍟', price: 11000 },
  { id: 'tea', label: 'Teh Botol', icon: '🧃', price: 6000 },
  { id: 'bread', label: 'Roti Krim', icon: '🥐', price: 9000 },
  { id: 'milk', label: 'Susu UHT', icon: '🥛', price: 8000 },
  { id: 'noodle', label: 'Pop Mie', icon: '🍜', price: 7000 },
];

const KURIR_ROUTES = [
  'Kos Melati No. 12',
  'Kantor Jl. Sudirman',
  'Rumah Blok C4',
];

export const KerjaTab: React.FC<KerjaTabProps> = ({
  state,
  onJobComplete,
  onPayExpense,
  onBanOjol,
  onClientBlocked,
  onAdvanceWorkTime,
  onHornSound,
}) => {
  const [mode, setMode] = useState<JobMode>('menu');

  // Ngojek state (Penumpang + Antar Makanan & Antrean Resto)
  const [ngojekFilter, setNgojekFilter] = useState<NgojekFilter>('all');
  const [ngojekOrderKind, setNgojekOrderKind] = useState<NgojekOrderKind>('ride');
  const [foodPreset, setFoodPreset] = useState<FoodOrderPreset>(FOOD_ORDER_PRESETS[0]);
  const [queuePos, setQueuePos] = useState(4);
  const [queueChatSent, setQueueChatSent] = useState(false);
  const [queueReceiptChecked, setQueueReceiptChecked] = useState(false);
  const [ngojekPhase, setNgojekPhase] = useState<NgojekPhase>('searching');
  const [offerSecs, setOfferSecs] = useState(10);
  const [roadEvent, setRoadEvent] = useState<RoadEvent>('clear');
  const [hornCount, setHornCount] = useState(0);
  const [rideProgress, setRideProgress] = useState(0);
  const [breakdownChecked, setBreakdownChecked] = useState(false);
  const [passengerQuote, setPassengerQuote] = useState('');
  const [ngojekReward, setNgojekReward] = useState({ fare: 0, tip: 0, stars: 5 });

  // Freelance state (Desain 3-step & Edit 3-step only)
  const [flType, setFlType] = useState<FreelanceTaskType>('desain');
  const [flPhase, setFlPhase] = useState<FreelancePhase>('typing');
  const [flPay, setFlPay] = useState(170000);
  const [flNegoUsed, setFlNegoUsed] = useState(false);
  const [flClientNote, setFlClientNote] = useState('');
  const [flHint, setFlHint] = useState<string | null>(null);
  // Desain 3 steps
  const [designStep, setDesignStep] = useState<1 | 2 | 3>(1);
  const [designSetIdx, setDesignSetIdx] = useState(0);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [designTargetLayout, setDesignTargetLayout] = useState<FreelanceLayoutOption>('Minimalis Clean');
  const [selectedLayout, setSelectedLayout] = useState<FreelanceLayoutOption | null>(null);
  const [designTargetStickers, setDesignTargetStickers] = useState<string[]>(STICKER_PAIRS[0]);
  const [selectedStickers, setSelectedStickers] = useState<string[]>([]);
  // Edit 3 steps
  const [editStep, setEditStep] = useState<1 | 2 | 3>(1);
  const [editTargetGrade, setEditTargetGrade] = useState<FreelanceGradeOption>('Warm Cozy');
  const [selectedGrade, setSelectedGrade] = useState<FreelanceGradeOption | null>(null);
  const [spottedDiffs, setSpottedDiffs] = useState<number[]>([]);
  const [editTargetExport, setEditTargetExport] = useState<FreelanceExportOption>('IG Story 9:16');

  // Jaga Warung state
  const [warungRound, setWarungRound] = useState(1);
  const [warungStage, setWarungStage] = useState<'serve' | 'curhat' | 'done'>('serve');
  const [warungOrder, setWarungOrder] = useState<string[]>([]);
  const [warungPicked, setWarungPicked] = useState<string[]>([]);
  const [warungSecs, setWarungSecs] = useState(10);
  const [warungEarned, setWarungEarned] = useState(0);
  const [warungFeedback, setWarungFeedback] = useState<string | null>(null);

  // Barista state
  const [baristaRound, setBaristaRound] = useState(1);
  const [baristaSteps, setBaristaSteps] = useState<string[]>([]);
  const [baristaStage, setBaristaStage] = useState<'make' | 'curhat' | 'done'>('make');
  const [baristaBonusTip, setBaristaBonusTip] = useState(0);
  const [baristaGotFreeCoffee, setBaristaGotFreeCoffee] = useState(false);
  const [baristaHint, setBaristaHint] = useState<string | null>(null);

  // Kasir Minimarket state
  const [kasirRound, setKasirRound] = useState(1);
  const [kasirCart, setKasirCart] = useState<MinimarketItemDef[]>([]);
  const [kasirScanned, setKasirScanned] = useState<string[]>([]);
  const [kasirPriceChoices, setKasirPriceChoices] = useState<number[]>([]);
  const [kasirFeedback, setKasirFeedback] = useState<string | null>(null);
  const [kasirStage, setKasirStage] = useState<'scan' | 'pay' | 'done'>('scan');
  const [kasirEarned, setKasirEarned] = useState(50000);

  // Kurir Paket state
  const [kurirRound, setKurirRound] = useState(1);
  const [kurirProgress, setKurirProgress] = useState(0);
  const [kurirStage, setKurirStage] = useState<'drive' | 'detour' | 'delivered' | 'done'>('drive');
  const [kurirBonusTip, setKurirBonusTip] = useState(0);
  const [kurirTotalEarned, setKurirTotalEarned] = useState(40000);
  const [kurirDetourChecked, setKurirDetourChecked] = useState(false);

  const shiftsOf = (k: JobKey) => state.jobProgress?.[k]?.shifts ?? 0;

  const isSickToday = state.cannotWorkOnDay === state.day;
  const isOjolBannedToday = state.ojolBannedOnDay === state.day;
  const canWork = !isSickToday && state.energy >= 12 && state.battery >= 10;
  const baristaUnlocked =
    state.day >= 5 ||
    state.baristaUnlocked ||
    Boolean(state.allLevelsUnlocked) ||
    isFreeBuyActive(state);

  // --- NGOJEK LOGIC (PENUMPANG & ANTAR MAKANAN + ANTREAN) ---
  const startNgojek = (overrideFilter?: NgojekFilter) => {
    const activeFilter = overrideFilter ?? ngojekFilter;
    const pickedKind: NgojekOrderKind =
      activeFilter === 'food'
        ? 'food'
        : activeFilter === 'ride'
          ? 'ride'
          : Math.random() < 0.55
            ? 'food'
            : 'ride';
    const pickedFood =
      FOOD_ORDER_PRESETS[Math.floor(Math.random() * FOOD_ORDER_PRESETS.length)];

    setMode('ngojek');
    setNgojekOrderKind(pickedKind);
    setFoodPreset(pickedFood);
    setQueuePos(4);
    setQueueChatSent(false);
    setQueueReceiptChecked(false);
    setNgojekPhase('searching');
    setOfferSecs(10);
    setHornCount(0);
    setRideProgress(0);
    setBreakdownChecked(false);
    setRoadEvent('clear');
  };

  useEffect(() => {
    if (mode !== 'ngojek') return;

    if (ngojekPhase === 'searching') {
      const t = setTimeout(() => {
        setOfferSecs(10);
        setNgojekPhase('offer');
      }, 1700);
      return () => clearTimeout(t);
    }

    if (ngojekPhase === 'offer') {
      if (offerSecs <= 0) {
        setNgojekPhase('missed');
        return;
      }
      const t = setTimeout(() => setOfferSecs((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }

    if (ngojekPhase === 'pickup') {
      const t = setTimeout(() => {
        if (ngojekOrderKind === 'food') {
          setQueuePos(4);
          setNgojekPhase('queueing');
          return;
        }
        setPassengerQuote(
          PASSENGER_LINES[Math.floor(Math.random() * PASSENGER_LINES.length)]
        );
        const events: RoadEvent[] = ['clear', 'rain', 'jam', 'chatty'];
        setRoadEvent(events[Math.floor(Math.random() * events.length)]);
        setHornCount(0);
        setRideProgress(0);
        setBreakdownChecked(false);
        setNgojekPhase('dropoff');
      }, 1800);
      return () => clearTimeout(t);
    }

    if (ngojekPhase === 'queueing') {
      if (queuePos <= 0) {
        setPassengerQuote(
          FOOD_CUSTOMER_LINES[Math.floor(Math.random() * FOOD_CUSTOMER_LINES.length)]
        );
        const events: RoadEvent[] = ['clear', 'rain', 'jam'];
        setRoadEvent(events[Math.floor(Math.random() * events.length)]);
        setHornCount(0);
        setRideProgress(0);
        setBreakdownChecked(false);
        setNgojekPhase('dropoff');
        return;
      }
      const t = setTimeout(() => setQueuePos((q) => Math.max(0, q - 1)), 2100);
      return () => clearTimeout(t);
    }

    if (ngojekPhase === 'dropoff') {
      if (roadEvent === 'jam' && hornCount < 3) return;
      if (!breakdownChecked && rideProgress >= 42 && rideProgress < 55) {
        setBreakdownChecked(true);
        if (Math.random() < 0.22) {
          setNgojekPhase('breakdown');
          return;
        }
      }
      if (rideProgress >= 100) {
        const shifts = shiftsOf('ngojek');
        const rawFare =
          ngojekOrderKind === 'food'
            ? foodPreset.basePay
            : 25000 + Math.floor(Math.random() * 14) * 1000;
        const rawTip =
          (ngojekOrderKind === 'food' && queueChatSent ? 6000 : 0) +
          (Math.random() < 0.5 ? 5000 + Math.floor(Math.random() * 5) * 1000 : 0);
        const fare = scaleJobPay(rawFare, shifts);
        const tip = scaleJobPay(rawTip, shifts);
        setNgojekReward({ fare, tip, stars: 5 });
        onJobComplete({
          jobKey: 'ngojek',
          title:
            ngojekOrderKind === 'food'
              ? `Antar Makanan (${foodPreset.resto})`
              : 'Tarikan Ngojek Selesai',
          money: fare + tip,
          energyCost: 11,
          batteryCost: 6,
          quotaCost: 4,
          minutes: ngojekOrderKind === 'food' ? 40 : 35,
          overthinkDelta: -2,
          isFoodDelivery: ngojekOrderKind === 'food',
        });
        setNgojekPhase('done');
        return;
      }
      const stepMs = roadEvent === 'rain' ? 210 : 135;
      const t = setTimeout(() => setRideProgress((p) => Math.min(100, p + 6)), stepMs);
      return () => clearTimeout(t);
    }
  }, [
    mode,
    ngojekPhase,
    offerSecs,
    roadEvent,
    hornCount,
    rideProgress,
    breakdownChecked,
    ngojekOrderKind,
    queuePos,
    queueChatSent,
    foodPreset,
  ]);

  // --- FREELANCE LOGIC (DESAIN & EDIT ONLY) ---
  const startFreelance = (preferredType?: FreelanceTaskType) => {
    const picked: FreelanceTaskType =
      preferredType ?? (Math.random() < 0.5 ? 'desain' : 'edit');
    const isAgency = state.careerPath === 'agency_tetap';
    const rawBase = isAgency ? 320000 : picked === 'desain' ? 175000 : 160000;
    const scaledPay = scaleJobPay(rawBase, shiftsOf('freelance'));

    setMode('freelance');
    setFlType(picked);
    setFlPhase('typing');
    setFlPay(scaledPay);
    setFlNegoUsed(false);
    setFlClientNote('');
    setFlHint(null);

    // Reset Desain 3-stage state
    setDesignStep(1);
    setDesignSetIdx(Math.floor(Math.random() * DESIGN_PALETTES.length));
    setSelectedColors([]);
    setDesignTargetLayout(LAYOUT_LIST[Math.floor(Math.random() * LAYOUT_LIST.length)]);
    setSelectedLayout(null);
    setDesignTargetStickers(STICKER_PAIRS[Math.floor(Math.random() * STICKER_PAIRS.length)]);
    setSelectedStickers([]);

    // Reset Edit 3-stage state
    setEditStep(1);
    setEditTargetGrade(GRADE_LIST[Math.floor(Math.random() * GRADE_LIST.length)]);
    setSelectedGrade(null);
    setSpottedDiffs([]);
    setEditTargetExport(EXPORT_LIST[Math.floor(Math.random() * EXPORT_LIST.length)]);
  };

  useEffect(() => {
    if (mode !== 'freelance') return;
    if (flPhase === 'typing') {
      const t = setTimeout(() => setFlPhase('offer'), 1400);
      return () => clearTimeout(t);
    }
  }, [mode, flPhase]);

  const finishFreelance = () => {
    if (!state.clientLostForever && state.careerPath !== 'agency_tetap' && Math.random() < 0.2) {
      setFlPhase('angry');
      return;
    }
    const label =
      state.careerPath === 'agency_tetap'
        ? 'Project Agency Tetap'
        : `Transfer Freelance (${flType.toUpperCase()})`;
    onJobComplete({
      jobKey: 'freelance',
      title: label,
      money: flPay,
      energyCost: 14,
      batteryCost: 8,
      quotaCost: 5,
      minutes: 45,
      overthinkDelta: 2,
    });
    setFlPhase('paid');
  };

  // --- JAGA WARUNG LOGIC ---
  const setupWarungRound = (roundNum: number) => {
    const pool = [...SHELF_ITEMS].sort(() => Math.random() - 0.5);
    setWarungRound(roundNum);
    setWarungOrder([pool[0].id, pool[1].id]);
    setWarungPicked([]);
    setWarungSecs(10);
    setWarungFeedback(null);
    setWarungStage('serve');
  };

  const startWarung = () => {
    setMode('warung');
    setWarungEarned(0);
    setupWarungRound(1);
  };

  const finishWarungShift = (totalBonus: number) => {
    const isOwner = state.careerPath === 'pemilik_warung';
    const rawPay = (isOwner ? 120000 : 45000) + totalBonus;
    const finalPay = scaleJobPay(rawPay, shiftsOf('warung'));
    setWarungEarned(finalPay);
    onJobComplete({
      jobKey: 'warung',
      title: isOwner ? 'Omzet Bersih Warung Sendiri' : 'Gaji Shift Jaga Warung',
      money: finalPay,
      energyCost: 13,
      batteryCost: 4,
      quotaCost: 2,
      minutes: 60,
      overthinkDelta: -3,
    });
    setWarungStage('done');
  };

  useEffect(() => {
    if (mode !== 'warung' || warungStage !== 'serve') return;
    if (warungSecs <= 0) {
      setWarungFeedback('Pembelinya kelamaan nunggu terus pergi...');
      const t = setTimeout(() => {
        if (warungRound >= 3) {
          finishWarungShift(warungEarned);
        } else {
          setupWarungRound(warungRound + 1);
        }
      }, 1200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setWarungSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [mode, warungStage, warungSecs, warungRound]);

  const handlePickShelfItem = (itemId: string) => {
    if (warungPicked.includes(itemId)) return;
    if (!warungOrder.includes(itemId)) {
      setWarungFeedback('Eh salah ambil barang, cek pesanan di warung!');
      return;
    }
    const nextPicked = [...warungPicked, itemId];
    setWarungPicked(nextPicked);
    setWarungFeedback(null);

    if (nextPicked.length === warungOrder.length) {
      const nextBonus = warungEarned + 10000;
      setWarungEarned(nextBonus);
      if (warungRound === 3) {
        setWarungStage('curhat');
      } else {
        setTimeout(() => setupWarungRound(warungRound + 1), 550);
      }
    }
  };

  // --- BARISTA LOGIC ---
  const startBarista = () => {
    if (!baristaUnlocked) return;
    setMode('barista');
    setBaristaRound(1);
    setBaristaSteps([]);
    setBaristaBonusTip(0);
    setBaristaGotFreeCoffee(false);
    setBaristaHint(null);
    setBaristaStage('make');
  };

  const handleBaristaTap = (stepId: string) => {
    const expected = BARISTA_RECIPES[baristaRound - 1].steps[baristaSteps.length];
    if (stepId !== expected) {
      const expectedLabel = BARISTA_STEPS.find((s) => s.id === expected)?.label || expected;
      setBaristaHint(`Urutannya keliru! Pilih ${expectedLabel} dulu.`);
      return;
    }
    const nextSteps = [...baristaSteps, stepId];
    setBaristaSteps(nextSteps);
    setBaristaHint(null);

    if (nextSteps.length === 4) {
      if (baristaRound >= 3) {
        setBaristaStage('curhat');
      } else {
        setTimeout(() => {
          setBaristaRound((r) => r + 1);
          setBaristaSteps([]);
        }, 650);
      }
    }
  };

  const finishBaristaShift = (extraTip: number) => {
    const gotCoffee = Math.random() < 0.65;
    const finalPay = scaleJobPay(60000 + extraTip, shiftsOf('barista'));
    setBaristaBonusTip(finalPay);
    setBaristaGotFreeCoffee(gotCoffee);
    onJobComplete({
      jobKey: 'barista',
      title: 'Shift Barista Coffee Shop',
      money: finalPay,
      energyCost: 13,
      batteryCost: 3,
      quotaCost: 2,
      minutes: 55,
      overthinkDelta: -5,
      reputationDelta: extraTip > 0 ? 4 : 1,
      fridgeFoodDelta: gotCoffee ? 1 : 0,
    });
    setBaristaStage('done');
  };

  // --- KASIR MINIMARKET LOGIC ---
  const setupKasirRound = (roundNum: number) => {
    const shuffled = [...MINIMARKET_ITEMS].sort(() => Math.random() - 0.5);
    const cart = shuffled.slice(0, 3);
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const wrongA = total + 5000;
    const wrongB = Math.max(5000, total - 4000);
    const choices = [total, wrongA, wrongB].sort(() => Math.random() - 0.5);
    setKasirRound(roundNum);
    setKasirCart(cart);
    setKasirScanned([]);
    setKasirPriceChoices(choices);
    setKasirFeedback(null);
    setKasirStage('scan');
  };

  const startKasir = () => {
    setMode('kasir');
    setupKasirRound(1);
  };

  const handleScanKasirItem = (itemId: string) => {
    if (kasirScanned.includes(itemId)) return;
    const next = [...kasirScanned, itemId];
    setKasirScanned(next);
    setKasirFeedback(null);
    if (next.length === kasirCart.length) {
      setKasirStage('pay');
    }
  };

  const handleConfirmKasirTotal = (pickedPrice: number) => {
    const realTotal = kasirCart.reduce((s, i) => s + i.price, 0);
    if (pickedPrice !== realTotal) {
      setKasirFeedback('Nominal struk salah! Hitung ulang barang di layar POS.');
      return;
    }
    if (kasirRound >= 3) {
      const finalPay = scaleJobPay(50000, shiftsOf('kasir'));
      setKasirEarned(finalPay);
      onJobComplete({
        jobKey: 'kasir',
        title: 'Shift Kasir Minimarket',
        money: finalPay,
        energyCost: 12,
        batteryCost: 3,
        quotaCost: 2,
        minutes: 50,
        overthinkDelta: -2,
      });
      setKasirStage('done');
    } else {
      setupKasirRound(kasirRound + 1);
    }
  };

  // --- KURIR PAKET LOGIC ---
  const startKurir = () => {
    setMode('kurir');
    setKurirRound(1);
    setKurirProgress(0);
    setKurirBonusTip(0);
    setKurirDetourChecked(false);
    setKurirStage('drive');
  };

  useEffect(() => {
    if (mode !== 'kurir' || kurirStage !== 'drive') return;
    if (!kurirDetourChecked && kurirProgress >= 48 && kurirProgress < 60) {
      setKurirDetourChecked(true);
      if (kurirRound === 2 || Math.random() < 0.35) {
        setKurirStage('detour');
        return;
      }
    }
    if (kurirProgress >= 100) {
      setKurirStage('delivered');
      return;
    }
    const t = setTimeout(() => setKurirProgress((p) => Math.min(100, p + 8)), 130);
    return () => clearTimeout(t);
  }, [mode, kurirStage, kurirProgress, kurirDetourChecked, kurirRound]);

  const handleKurirDeliver = () => {
    if (kurirRound >= 3) {
      const tip = Math.random() < 0.7 ? 10000 : 5000;
      const finalPay = scaleJobPay(40000 + tip, shiftsOf('kurir'));
      setKurirBonusTip(tip);
      setKurirTotalEarned(finalPay);
      onJobComplete({
        jobKey: 'kurir',
        title: 'Antar Paket Kurir Express',
        money: finalPay,
        energyCost: 12,
        batteryCost: 5,
        quotaCost: 4,
        minutes: 45,
        overthinkDelta: -2,
      });
      setKurirStage('done');
    } else {
      setKurirRound((r) => r + 1);
      setKurirProgress(0);
      setKurirDetourChecked(false);
      setKurirStage('drive');
    }
  };

  const renderRankBadge = (jobKey: JobKey) => {
    const curShifts = shiftsOf(jobKey);
    const info = getJobRankInfo(curShifts);
    const nextGoal = info.nextAtShifts;
    return (
      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold">
          <TrendingUp className="w-3 h-3" />
          Lv.{info.rank} {info.title}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
          Gaji {info.multiplier}x
        </span>
        <span className="text-[10px] font-bold text-slate-400">
          {nextGoal ? `${curShifts}/${nextGoal} shift naik pangkat` : `${curShifts} shift (MAX)`}
        </span>
      </div>
    );
  };

  // --- RENDER MENU ---
  if (mode === 'menu') {
    const isAgency = state.careerPath === 'agency_tetap';
    const isWarungOwner = state.careerPath === 'pemilik_warung';

    const ngojekMin = scaleJobPay(25000, shiftsOf('ngojek'));
    const ngojekMax = scaleJobPay(42000, shiftsOf('ngojek'));
    const flPayPreview = scaleJobPay(isAgency ? 320000 : 160000, shiftsOf('freelance'));
    const warungPayPreview = scaleJobPay(isWarungOwner ? 120000 : 45000, shiftsOf('warung'));
    const baristaPayPreview = scaleJobPay(60000, shiftsOf('barista'));
    const kasirPayPreview = scaleJobPay(50000, shiftsOf('kasir'));
    const kurirPayPreview = scaleJobPay(40000, shiftsOf('kurir'));

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="glass-card-3d p-4">
          <h2 className="text-base title-3d">
            {isAgency
              ? 'Kerja & Karir Staf Agency'
              : isWarungOwner
                ? 'Kelola Warung & Kerja Sampingan'
                : 'Kerja & Naik Pangkat'}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Makin sering kerja, pangkatmu naik dan gaji tiap shift ikut bertambah otomatis!
          </p>
        </div>

        {isSickToday && (
          <div className="glass-card-3d bg-rose-50/90 border-rose-200 p-3.5 text-xs font-semibold text-rose-700">
            Kamu lagi sakit seharian karena semalam maksain tidur tanpa makan/obat. Istirahat di Kamar Kos dulu sampai besok!
          </div>
        )}

        {!isSickToday && !canWork && (
          <div className="glass-card-3d bg-rose-50/90 border-rose-200 p-3.5 text-xs font-semibold text-rose-700">
            Energi atau baterai HP kamu lagi kritis banget. Istirahat, makan, atau cas HP dulu di Kamar Kos!
          </div>
        )}

        <div className="space-y-3">
          {/* 1. Ngojek (Penumpang + Antar Makanan & Antre Resto) */}
          <button
            type="button"
            disabled={!canWork || isOjolBannedToday}
            onClick={() => startNgojek()}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-200 to-green-300 text-[#365314] flex items-center justify-center shrink-0 shadow-sm">
              <Bike className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">
                  Ngojek &amp; Antar Makanan
                </h3>
                <span className="text-[11px] font-extrabold text-emerald-700 shrink-0 tabular-nums">
                  {formatRupiah(ngojekMin)}–{formatRupiah(ngojekMax)}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {isOjolBannedToday
                  ? 'Akun lagi kena suspend 1 hari gara-gara batalin orderan.'
                  : 'Narik penumpang atau antar makanan & minuman (pakai antre di resto!).'}
              </p>
              {renderRankBadge('ngojek')}
            </div>
          </button>

          {/* 2. Freelance (Desain & Edit Interaktif) */}
          <button
            type="button"
            disabled={!canWork}
            onClick={() => startFreelance()}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-200 to-blue-300 text-sky-900 flex items-center justify-center shrink-0 shadow-sm">
              <Laptop className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {isAgency ? 'Project Staf Tetap Agency' : 'Freelance Desain & Edit'}
                </h3>
                <span className="text-[11px] font-extrabold text-sky-700 shrink-0 tabular-nums">
                  {formatRupiah(flPayPreview)}+
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {isAgency
                  ? 'Kerjain brief desain & editing tetap Agency berbayar tinggi di studio 3D.'
                  : 'Nego bayaran di HP meja, lalu beresin 3 tahap studio desain grafis atau editing.'}
              </p>
              {renderRankBadge('freelance')}
            </div>
          </button>

          {/* 3. Jaga Warung */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startWarung}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-200 to-orange-300 text-amber-900 flex items-center justify-center shrink-0 shadow-sm">
              <Store className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {isWarungOwner ? 'Kelola Warung Sendiri' : 'Jaga Warung Tante'}
                </h3>
                <span className="text-[11px] font-extrabold text-amber-700 shrink-0 tabular-nums">
                  {formatRupiah(warungPayPreview)}+
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Layani pembeli di konter warung 3D, ambil belanjaan langsung dari rak.
              </p>
              {renderRankBadge('warung')}
            </div>
          </button>

          {/* 4. Barista */}
          <button
            type="button"
            disabled={!canWork || !baristaUnlocked}
            onClick={startBarista}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-60 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-800 to-amber-950 text-amber-100 flex items-center justify-center shrink-0 shadow-sm">
              {baristaUnlocked ? <Coffee className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Barista Coffee Shop</h3>
                <span className="text-[11px] font-extrabold text-amber-800 shrink-0 tabular-nums">
                  {baristaUnlocked ? `${formatRupiah(baristaPayPreview)}+` : 'Terkunci 🔒'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {baristaUnlocked
                  ? 'Racik kopi kekinian di kafe 3D, dengerin curhat pelanggan & dapat kopi gratis!'
                  : 'Terbuka mulai Hari ke-5 atau lewat ajakan kerja bareng Adit.'}
              </p>
              {baristaUnlocked && renderRankBadge('barista')}
            </div>
          </button>

          {/* 5. Kasir Minimarket */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startKasir}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Kasir Minimarket</h3>
                <span className="text-[11px] font-extrabold text-blue-700 shrink-0 tabular-nums">
                  {formatRupiah(kasirPayPreview)}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Scan belanjaan pelanggan di meja kasir 3D lalu konfirmasi total struk POS.
              </p>
              {renderRankBadge('kasir')}
            </div>
          </button>

          {/* 6. Kurir Paket */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startKurir}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-start gap-3.5 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Package className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Kurir Paket Express</h3>
                <span className="text-[11px] font-extrabold text-orange-700 shrink-0 tabular-nums">
                  {formatRupiah(kurirPayPreview)}+
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Bawa kardus paket di motor 3D keliling komplek, antar cepat ke alamat tujuan.
              </p>
              {renderRankBadge('kurir')}
            </div>
          </button>
        </div>
      </div>
    );
  }

  // --- RENDER NGOJEK 3D (PENUMPANG & ANTAR MAKANAN) ---
  if (mode === 'ngojek') {
    const isRaining = ngojekPhase === 'dropoff' && roadEvent === 'rain';
    const isJammed = ngojekPhase === 'dropoff' && roadEvent === 'jam' && hornCount < 3;
    const isMoving =
      ngojekPhase === 'searching' ||
      ngojekPhase === 'pickup' ||
      (ngojekPhase === 'dropoff' && !isJammed);

    return (
      <div className="p-4 space-y-3.5 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">
            {ngojekOrderKind === 'food' && ngojekPhase !== 'searching'
              ? 'Antar Makanan & Minuman'
              : 'Ngojek & Food Online'}
          </h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        {/* Filter Mode Pill while searching or choosing order type */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
          {[
            { id: 'all' as NgojekFilter, label: '🎲 Acak' },
            { id: 'ride' as NgojekFilter, label: '🏍️ Penumpang' },
            { id: 'food' as NgojekFilter, label: '🍔 Makanan' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setNgojekFilter(opt.id);
                if (ngojekPhase === 'searching' || ngojekPhase === 'missed' || ngojekPhase === 'offer') {
                  startNgojek(opt.id);
                }
              }}
              className={`py-1.5 rounded-lg transition cursor-pointer ${
                ngojekFilter === opt.id
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <NgojekRoad3D
          isMoving={isMoving}
          isRaining={isRaining}
          isJammed={isJammed || ngojekPhase === 'breakdown'}
          showOrderPin={ngojekPhase === 'offer'}
          isSearching={ngojekPhase === 'searching'}
          orderKind={ngojekOrderKind}
          isQueueing={ngojekPhase === 'queueing'}
          queuePos={Math.max(1, queuePos)}
          restoName={foodPreset.resto}
        />

        {ngojekPhase === 'searching' && (
          <div className="glass-card-3d p-4 text-center space-y-2">
            <p className="text-sm font-bold text-[#111827]">
              {ngojekFilter === 'food'
                ? 'Menunggu orderan resto masuk...'
                : ngojekFilter === 'ride'
                  ? 'Mencari penumpang terdekat...'
                  : 'Mencari orderan penumpang & makanan...'}
            </p>
            <div className="flex justify-center gap-1.5 py-1">
              <span className="w-2 h-2 rounded-full bg-lime-500 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-lime-500 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-lime-500 dot-typing" />
            </div>
          </div>
        )}

        {ngojekPhase === 'offer' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d">
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-extrabold uppercase ${
                  ngojekOrderKind === 'food' ? 'text-amber-600' : 'text-orange-600'
                }`}
              >
                {ngojekOrderKind === 'food' ? '🍔 Orderan Antar Makanan!' : '🏍️ Orderan Penumpang!'}
              </span>
              <span className="text-xs font-extrabold bg-orange-100 text-orange-800 px-2.5 py-1 rounded-lg tabular-nums">
                {offerSecs} detik
              </span>
            </div>
            {ngojekOrderKind === 'food' ? (
              <div className="bg-orange-50/80 rounded-xl p-3 space-y-1 text-xs">
                <p className="font-extrabold text-[#111827]">
                  Resto: {foodPreset.resto}
                </p>
                <p className="text-slate-700 font-semibold">
                  Menu: {foodPreset.items}
                </p>
                <p className="text-slate-500">
                  Antar ke: {foodPreset.dropoff}
                </p>
              </div>
            ) : (
              <p className="text-sm font-bold text-[#111827]">
                Jemput di Halte Kos Mawar → Stasiun Kota
              </p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => startNgojek()}
                className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Lewati
              </button>
              <button
                type="button"
                onClick={() => setNgojekPhase('pickup')}
                className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Ambil Orderan!
              </button>
            </div>
          </div>
        )}

        {ngojekPhase === 'missed' && (
          <div className="glass-card-3d p-4 text-center space-y-3">
            <p className="text-sm font-bold text-rose-600">
              Orderan diambil driver lain.
            </p>
            <button
              type="button"
              onClick={() => startNgojek()}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Cari Orderan Lagi
            </button>
          </div>
        )}

        {ngojekPhase === 'pickup' && (
          <div className="glass-card-3d p-4 text-center">
            <p className="text-sm font-bold text-[#111827]">
              {ngojekOrderKind === 'food'
                ? `Meluncur menuju ${foodPreset.resto}...`
                : 'Lagi meluncur ke titik jemput penumpang...'}
            </p>
          </div>
        )}

        {ngojekPhase === 'queueing' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-amber-700 uppercase">
                  Antrean Restoran
                </p>
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {foodPreset.resto}
                </h3>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold tabular-nums">
                Antrean #{Math.max(1, queuePos)}
              </span>
            </div>

            <div className="bg-amber-50/90 rounded-xl p-3 space-y-1 text-xs">
              <p className="font-bold text-[#111827]">
                Pesanan: {foodPreset.items}
              </p>
              <p className="text-slate-600">
                {QUEUE_STATUS_TEXT[Math.max(1, queuePos)] || 'Pesanan siap diambil!'}
              </p>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                style={{ width: `${Math.min(100, ((4 - queuePos) / 4) * 100 + 15)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={queueChatSent}
                onClick={() => setQueueChatSent(true)}
                className={`h-11 px-2 text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                  queueChatSent ? 'bg-emerald-100 text-emerald-800 rounded-xl' : 'btn-3d-blue'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{queueChatSent ? 'Pembeli Sabar (+Tip)' : 'Kabari Masih Antre'}</span>
              </button>
              <button
                type="button"
                disabled={queueReceiptChecked}
                onClick={() => {
                  setQueueReceiptChecked(true);
                  setQueuePos((q) => Math.max(0, q - 1));
                }}
                className={`h-11 px-2 text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                  queueReceiptChecked ? 'bg-emerald-100 text-emerald-800 rounded-xl' : 'btn-3d-yellow'
                }`}
              >
                <Receipt className="w-3.5 h-3.5 shrink-0" />
                <span>{queueReceiptChecked ? 'Struk Dicek ✓' : 'Cek Struk Cepat'}</span>
              </button>
            </div>
          </div>
        )}

        {ngojekPhase === 'breakdown' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d border-amber-200">
            <div className="flex items-center gap-2 text-amber-700">
              <Wrench className="w-5 h-5 shrink-0" />
              <p className="text-sm font-extrabold">Waduh! Motor Mogok di Tengah Jalan</p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {ngojekOrderKind === 'food'
                ? 'Mesin tiba-tiba mati pas bawa pesanan makanan! Takut makanannya keburu dingin.'
                : 'Mesin tiba-tiba mati pas bawa penumpang. Penumpang udah ngeliatin jam tangannya.'}
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  if (onPayExpense('Servis Motor Mogok', 50000, 4)) {
                    setRideProgress((p) => Math.max(p, 62));
                    setNgojekPhase('dropoff');
                  }
                }}
                className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                {isFreeBuyActive(state)
                  ? 'Dorong ke Bengkel Terdekat (GRATIS 👑)'
                  : 'Dorong ke Bengkel Terdekat (-Rp 50.000)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onAdvanceWorkTime(
                    30,
                    'Dibantu Temen Pas Motor Mogok',
                    'Motor sempat mogok saat narik, untung dibantu temen kos dorong sampai bengkel.'
                  );
                  setRideProgress((p) => Math.max(p, 62));
                  setNgojekPhase('dropoff');
                }}
                className="w-full h-11 btn-3d-blue text-xs font-bold cursor-pointer"
              >
                Telepon Temen Minta Bantuan (Tunggu 30 Menit)
              </button>
              <button
                type="button"
                onClick={() => {
                  onBanOjol();
                  setMode('menu');
                }}
                className="w-full h-11 btn-3d-red text-xs font-bold cursor-pointer"
              >
                Batalin Orderan (Kena Suspend 1 Hari)
              </button>
            </div>
          </div>
        )}

        {ngojekPhase === 'dropoff' && (
          <div className="glass-card-3d p-4 space-y-3">
            <div className="bg-slate-50 rounded-xl p-3 text-xs text-[#374151]">
              <span className="font-bold text-[#111827] block mb-0.5">
                {ngojekOrderKind === 'food' ? `Pembeli (${foodPreset.dropoff}):` : 'Penumpang:'}
              </span>
              "{passengerQuote}"
            </div>

            {roadEvent === 'chatty' && ngojekOrderKind === 'ride' && (
              <div className="bg-pink-50 rounded-xl p-3 text-xs text-pink-900 bubble-in">
                "{CHATTY_LINES[Math.floor(rideProgress / 35) % CHATTY_LINES.length]}"
              </div>
            )}

            {isJammed ? (
              <div className="space-y-2.5 text-center">
                <p className="text-xs font-bold text-amber-700">
                  Macet parah di depan! Tap klakson {3 - hornCount}x biar jalan kebuka.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onHornSound();
                    setHornCount((c) => c + 1);
                  }}
                  className="w-full h-12 btn-3d-yellow font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Klakson ({hornCount}/3)</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>
                    {ngojekOrderKind === 'food'
                      ? `Mengantar makanan ke ${foodPreset.dropoff}...`
                      : 'Mengantar ke tujuan...'}
                  </span>
                  <span className="tabular-nums">{rideProgress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-lime-400 to-green-500 transition-all duration-150"
                    style={{ width: `${rideProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {ngojekPhase === 'done' && (
          <div className="glass-card-3d p-5 text-center space-y-3 pop-3d">
            <div className="flex justify-center gap-1 text-amber-400">
              {Array.from({ length: ngojekReward.stars }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>
            <h3 className="text-base font-extrabold text-[#111827]">
              {ngojekOrderKind === 'food' ? 'Makanan Diterima Pembeli!' : 'Penumpang Sampai!'}
            </h3>
            <div className="bg-lime-50 rounded-xl p-3 text-xs space-y-1">
              <p className="font-bold text-[#111827]">
                Ongkos masuk: {formatRupiah(ngojekReward.fare)}
              </p>
              {ngojekReward.tip > 0 && (
                <p className="font-bold text-pink-600">
                  + Tip Pelanggan: {formatRupiah(ngojekReward.tip)}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setMode('menu')}
                className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => startNgojek()}
                className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Tarik Lagi
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER FREELANCE 3D (DESAIN & EDIT ONLY) ---
  if (mode === 'freelance') {
    const palette = DESIGN_PALETTES[designSetIdx];
    const deskPhase = flPhase === 'angry' ? 'work' : flPhase;

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Studio Freelance 3D</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        {/* Allow picking Desain vs Edit directly */}
        {(flPhase === 'typing' || flPhase === 'offer') && (
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => startFreelance('desain')}
              className={`py-1.5 rounded-lg cursor-pointer transition ${
                flType === 'desain' ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-500'
              }`}
            >
              🎨 Project Desain
            </button>
            <button
              type="button"
              onClick={() => startFreelance('edit')}
              className={`py-1.5 rounded-lg cursor-pointer transition ${
                flType === 'edit' ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-500'
              }`}
            >
              ✂️ Project Edit
            </button>
          </div>
        )}

        {flPhase === 'angry' ? (
          <div className="glass-card-3d p-4 space-y-3 pop-3d border-rose-200">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-extrabold">Klien Tiba-tiba Ngamuk!</p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              "Kak ini hasil revisinya kok beda sama kemauan saya?! Mau tanggung jawab gimana nih?!"
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const discounted = Math.round(flPay * 0.8);
                  onJobComplete({
                    jobKey: 'freelance',
                    title: 'Freelance (Revisi Gratis)',
                    money: discounted,
                    energyCost: 16,
                    batteryCost: 8,
                    quotaCost: 5,
                    minutes: 55,
                    overthinkDelta: 4,
                    reputationDelta: 6,
                  });
                  setFlPay(discounted);
                  setFlPhase('paid');
                }}
                className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Minta Maaf &amp; Revisi Gratis ({formatRupiah(Math.round(flPay * 0.8))})
              </button>
              <button
                type="button"
                onClick={() => {
                  const full = Math.random() < 0.55;
                  const finalPay = full ? flPay : Math.round(flPay * 0.5);
                  onJobComplete({
                    jobKey: 'freelance',
                    title: full ? 'Freelance (Negosiasi Sukses)' : 'Freelance (Potongan Klien)',
                    money: finalPay,
                    energyCost: 14,
                    batteryCost: 8,
                    quotaCost: 5,
                    minutes: 45,
                    overthinkDelta: 6,
                  });
                  setFlPay(finalPay);
                  setFlPhase('paid');
                }}
                className="w-full h-11 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Bela Diri Sopan Sesuai Brief
              </button>
              <button
                type="button"
                onClick={() => {
                  onClientBlocked();
                  setMode('menu');
                }}
                className="w-full h-11 btn-3d-red text-xs font-bold cursor-pointer"
              >
                Blokir Klien (Gak Dibayar &amp; Hilang 1 Klien)
              </button>
            </div>
          </div>
        ) : (
          <FreelanceDesk3D
            flPhase={deskPhase}
            flType={flType}
            flPay={flPay}
            flNegoUsed={flNegoUsed}
            flClientNote={flClientNote}
            designStep={designStep}
            palette={palette}
            selectedColors={selectedColors}
            onToggleColor={(hex) => {
              const active = selectedColors.includes(hex);
              const next = active
                ? selectedColors.filter((c) => c !== hex)
                : [...selectedColors, hex].slice(0, 3);
              setSelectedColors(next);
              if (next.length === 3) {
                if (palette.target.every((t) => next.includes(t))) {
                  setFlHint(null);
                  setDesignStep(2);
                } else {
                  setFlHint('Kombinasi warna belum cocok sama contoh di kanan atas!');
                }
              } else {
                setFlHint(null);
              }
            }}
            designTargetLayout={designTargetLayout}
            selectedLayout={selectedLayout}
            onSelectLayout={(layout) => {
              setSelectedLayout(layout);
              if (layout === designTargetLayout) {
                setFlHint(null);
                setDesignStep(3);
              } else {
                setFlHint(`Brief klien minta layout "${designTargetLayout}", coba pilih yang itu!`);
              }
            }}
            designTargetStickers={designTargetStickers}
            selectedStickers={selectedStickers}
            onToggleSticker={(st) => {
              const active = selectedStickers.includes(st);
              const next = active
                ? selectedStickers.filter((s) => s !== st)
                : [...selectedStickers, st].slice(0, 2);
              setSelectedStickers(next);
              if (next.length === 2) {
                if (designTargetStickers.every((t) => next.includes(t))) {
                  setFlHint(null);
                  finishFreelance();
                } else {
                  setFlHint(`Stiker belum cocok! Klien minta: ${designTargetStickers.join(' + ')}`);
                }
              } else {
                setFlHint(null);
              }
            }}
            editStep={editStep}
            editTargetGrade={editTargetGrade}
            selectedGrade={selectedGrade}
            onSelectGrade={(grade) => {
              setSelectedGrade(grade);
              if (grade === editTargetGrade) {
                setFlHint(null);
                setEditStep(2);
              } else {
                setFlHint(`Tone belum pas! Klien minta "${editTargetGrade}".`);
              }
            }}
            spottedDiffs={spottedDiffs}
            onSpotDiff={(idx) => {
              const next = spottedDiffs.includes(idx)
                ? spottedDiffs
                : [...spottedDiffs, idx];
              setSpottedDiffs(next);
              if (next.length === 3) {
                setFlHint(null);
                setEditStep(3);
              }
            }}
            editTargetExport={editTargetExport}
            onSelectExport={(exp) => {
              if (exp === editTargetExport) {
                setFlHint(null);
                finishFreelance();
              } else {
                setFlHint(`Format salah! Brief minta render "${editTargetExport}".`);
              }
            }}
            workHint={flHint}
            onAcceptOffer={() => setFlPhase('work')}
            onNegoOffer={() => {
              setFlNegoUsed(true);
              if (Math.random() < 0.7) {
                setFlPay((p) => p + 40000);
                setFlClientNote('Oke deal naik Rp 40.000 asal hasilnya rapi ya!');
              } else {
                setFlPay((p) => p + 15000);
                setFlClientNote('Mentok nambah Rp 15.000 nih kak, gass ya?');
              }
            }}
            onRejectOffer={() => setFlPhase('rejected')}
            onRetrySearch={() => startFreelance()}
            onExit={() => setMode('menu')}
          />
        )}
      </div>
    );
  }

  // --- RENDER BARISTA 3D ---
  if (mode === 'barista') {
    const recipe = BARISTA_RECIPES[baristaRound - 1];
    const nextStepId = recipe.steps[baristaSteps.length];

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Barista Coffee Shop</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        <BaristaCafe3D
          customerRound={baristaRound}
          orderName={recipe.name}
          orderTags={recipe.steps}
          completedSteps={baristaSteps}
          isServingDone={baristaStage !== 'make'}
        />

        {baristaStage === 'make' && (
          <div className="glass-card-3d p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-600">Pelanggan {baristaRound}/3</span>
              <span className="text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                Langkah {baristaSteps.length}/4
              </span>
            </div>

            <p className="text-xs text-slate-600">
              Racik berurutan:{' '}
              <strong className="text-[#111827]">
                Biji Kopi → Susu Segar → Es Batu → Shaker
              </strong>
            </p>

            {baristaHint && (
              <p className="text-xs font-bold text-rose-600">{baristaHint}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {BARISTA_STEPS.map((st) => {
                const done = baristaSteps.includes(st.id);
                const isNext = nextStepId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleBaristaTap(st.id)}
                    className={`h-12 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                      done
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : isNext
                          ? 'btn-3d-yellow'
                          : 'btn-3d-gray'
                    }`}
                  >
                    <span className="text-base">{st.icon}</span>
                    <span>{done ? `✓ ${st.label}` : st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {baristaStage === 'curhat' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d">
            <p className="text-xs font-extrabold text-[#111827]">
              ☕ Pelanggan Ke-3 Curhat di Meja Bar
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              "Mas/Mbak, kopi bikinannya enak banget... Aku lagi capek banget habis lembur kantor boleh cerita bentar?"
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => finishBaristaShift(15000)}
                className="h-11 btn-3d-pink text-xs font-extrabold cursor-pointer"
              >
                Dengerin (+Tip 15rb)
              </button>
              <button
                type="button"
                onClick={() => finishBaristaShift(0)}
                className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Langsung Kasih Struk
              </button>
            </div>
          </div>
        )}

        {baristaStage === 'done' && (
          <div className="glass-card-3d p-5 text-center space-y-3 pop-3d">
            <div className="text-3xl">☕💸</div>
            <h3 className="text-base font-extrabold text-[#111827]">Shift Barista Selesai!</h3>
            <p className="text-base font-extrabold text-emerald-700 tabular-nums">
              +{formatRupiah(baristaBonusTip)}
            </p>
            {baristaGotFreeCoffee && (
              <p className="text-xs font-bold text-amber-800 bg-amber-50 rounded-xl py-2 px-3">
                Bonus Manager: +1 Kopi Gratis masuk kulkas kamar!
              </p>
            )}
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER KASIR MINIMARKET 3D ---
  if (mode === 'kasir') {
    const cartTotal = kasirCart.reduce((s, i) => s + i.price, 0);

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Kasir Minimarket</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        <Minimarket3D
          customerRound={kasirRound}
          cartItems={kasirCart}
          scannedIds={kasirScanned}
          totalPrice={cartTotal}
          onScanItem={handleScanKasirItem}
        />

        {kasirStage === 'scan' && (
          <div className="glass-card-3d p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-slate-600">Pelanggan {kasirRound}/3</span>
              <span className="text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                Scan {kasirScanned.length}/{kasirCart.length}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Ketuk semua barang di meja kasir 3D atau tombol di bawah untuk scan barcode:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {kasirCart.map((item) => {
                const done = kasirScanned.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleScanKasirItem(item.id)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold flex flex-col items-center gap-1 cursor-pointer ${
                      done ? 'bg-emerald-100 text-emerald-800' : 'btn-3d-gray'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="truncate max-w-full">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {kasirStage === 'pay' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d">
            <p className="text-xs font-extrabold text-[#111827]">
              Semua barang terscan! Konfirmasi total belanjaan pelanggan {kasirRound}/3:
            </p>
            {kasirFeedback && (
              <p className="text-xs font-bold text-rose-600">{kasirFeedback}</p>
            )}
            <div className="grid grid-cols-3 gap-2">
              {kasirPriceChoices.map((price) => (
                <button
                  key={price}
                  type="button"
                  onClick={() => handleConfirmKasirTotal(price)}
                  className="h-11 btn-3d-blue text-xs font-extrabold tabular-nums cursor-pointer"
                >
                  {formatRupiah(price)}
                </button>
              ))}
            </div>
          </div>
        )}

        {kasirStage === 'done' && (
          <div className="glass-card-3d p-5 text-center space-y-3 pop-3d">
            <div className="text-3xl">🛒💳</div>
            <h3 className="text-base font-extrabold text-[#111827]">
              Shift Kasir Minimarket Selesai!
            </h3>
            <p className="text-base font-extrabold text-emerald-700 tabular-nums">
              +{formatRupiah(kasirEarned)}
            </p>
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER KURIR PAKET 3D ---
  if (mode === 'kurir') {
    const address = KURIR_ROUTES[kurirRound - 1];

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Kurir Paket Express</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        <KurirRoad3D
          isMoving={kurirStage === 'drive'}
          isDelivered={kurirStage === 'delivered' || kurirStage === 'done'}
          addressLabel={address}
          progress={kurirProgress}
        />

        {kurirStage === 'drive' && (
          <div className="glass-card-3d p-4 space-y-2">
            <div className="flex justify-between text-xs font-extrabold text-slate-600">
              <span>Paket {kurirRound}/3 → {address}</span>
              <span className="tabular-nums">{kurirProgress}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-400 to-amber-500 transition-all duration-150"
                style={{ width: `${kurirProgress}%` }}
              />
            </div>
          </div>
        )}

        {kurirStage === 'detour' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d">
            <p className="text-xs font-extrabold text-orange-700">
              🗺️ Gang Depan Ditutup Acara Hajatan!
            </p>
            <p className="text-xs text-slate-600">
              Pilih cara cari jalan pintas menuju {address}:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setKurirProgress(78);
                  setKurirStage('drive');
                }}
                className="h-11 btn-3d-yellow text-xs font-extrabold cursor-pointer"
              >
                Tanya Warga Lokal
              </button>
              <button
                type="button"
                onClick={() => {
                  setKurirProgress(72);
                  setKurirStage('drive');
                }}
                className="h-11 btn-3d-blue text-xs font-extrabold cursor-pointer"
              >
                Cek Rute Maps
              </button>
            </div>
          </div>
        )}

        {kurirStage === 'delivered' && (
          <div className="glass-card-3d p-4 space-y-3 text-center pop-3d">
            <p className="text-sm font-extrabold text-[#111827]">
              📦 Sampai di {address}!
            </p>
            <p className="text-xs text-slate-600">
              Serahkan paket ke penerima dan foto bukti antar.
            </p>
            <button
              type="button"
              onClick={handleKurirDeliver}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              {kurirRound >= 3 ? 'Selesaikan Pengiriman Terakhir' : 'Antar Paket Berikutnya'}
            </button>
          </div>
        )}

        {kurirStage === 'done' && (
          <div className="glass-card-3d p-5 text-center space-y-3 pop-3d">
            <div className="text-3xl">📦🛵</div>
            <h3 className="text-base font-extrabold text-[#111827]">
              Semua Paket Terkirim!
            </h3>
            <p className="text-base font-extrabold text-emerald-700 tabular-nums">
              +{formatRupiah(kurirTotalEarned)}
            </p>
            <p className="text-[11px] text-slate-500">
              Termasuk bonus tip pelanggan +{formatRupiah(kurirBonusTip)}
            </p>
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER JAGA WARUNG 3D ---
  const orderText = `Beli ${warungOrder
    .map((id) => SHELF_ITEMS.find((s) => s.id === id)?.label)
    .join(' & ')}`;

  return (
    <div className="p-4 space-y-4 page-enter-3d">
      <div className="flex items-center justify-between">
        <h2 className="text-base title-3d">
          {state.careerPath === 'pemilik_warung' ? 'Kelola Warung Sendiri' : 'Jaga Warung Tante'}
        </h2>
        <button
          type="button"
          onClick={() => setMode('menu')}
          className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          Keluar
        </button>
      </div>

      {warungStage === 'serve' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold px-1">
            <span className="text-slate-600">Pembeli {warungRound}/3</span>
            <span className="text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg tabular-nums">
              {warungSecs} detik
            </span>
          </div>

          <Warung3D
            mode="work"
            customerOrderText={orderText}
            customerRound={warungRound}
            pickedIds={warungPicked}
            onTapShelfItem={handlePickShelfItem}
          />

          <p className="text-[11px] text-center text-slate-600 font-medium">
            Ketuk langsung barangnya di rak warung 3D atau pilih cepat di bawah:
          </p>

          {warungFeedback && (
            <p className="text-xs font-semibold text-rose-600 text-center">
              {warungFeedback}
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-2">
            {SHELF_ITEMS.map((item) => {
              const picked = warungPicked.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickShelfItem(item.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    picked ? 'bg-lime-200 text-[#365314]' : 'btn-3d-gray'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {warungStage === 'curhat' && (
        <div className="glass-card-3d p-4 space-y-3 pop-3d">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🥺</span>
            <div>
              <p className="text-xs font-extrabold text-[#111827]">
                Pembeli Ke-3 Tiba-tiba Curhat
              </p>
              <p className="text-xs text-slate-600">
                "Mau curhat bentar boleh kak? Aku barusan diputusin pas lagi laper..."
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => finishWarungShift(warungEarned + 15000)}
              className="h-11 btn-3d-pink text-xs font-extrabold cursor-pointer"
            >
              Dengerin
            </button>
            <button
              type="button"
              onClick={() => finishWarungShift(warungEarned)}
              className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
            >
              Langsung bayar aja
            </button>
          </div>
        </div>
      )}

      {warungStage === 'done' && (
        <div className="glass-card-3d p-5 text-center space-y-3 pop-3d">
          <div className="text-3xl">👵💸</div>
          <h3 className="text-base font-extrabold text-[#111827]">
            Shift Jaga Warung Selesai!
          </h3>
          <p className="text-xs text-slate-600">
            {state.careerPath === 'pemilik_warung'
              ? 'Total keuntungan bersih shift warungmu:'
              : 'Tante Warung kasih upah jaga plus bonus pembeli:'}
          </p>
          <p className="text-lg font-extrabold text-emerald-700 tabular-nums">
            +{formatRupiah(warungEarned)}
          </p>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
          >
            Selesai
          </button>
        </div>
      )}
    </div>
  );
};
