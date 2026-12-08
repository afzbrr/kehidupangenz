import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Coffee,
  Laptop,
  Lock,
  Package,
  ShoppingCart,
  Star,
  Store,
  Volume2,
  Wrench,
} from 'lucide-react';
import { formatRupiah, isFreeBuyActive } from '../engine';
import type { GameState } from '../types';
import { BaristaCafe3D } from './BaristaCafe3D';
import { FreelanceDesk3D } from './FreelanceDesk3D';
import { KurirRoad3D } from './KurirRoad3D';
import { Minimarket3D, type MinimarketItemDef } from './Minimarket3D';
import { NgojekRoad3D } from './NgojekRoad3D';
import { Warung3D } from './Warung3D';

interface KerjaTabProps {
  state: GameState;
  onJobComplete: (params: {
    title: string;
    money: number;
    energyCost: number;
    batteryCost: number;
    quotaCost: number;
    minutes: number;
    overthinkDelta?: number;
    reputationDelta?: number;
    fridgeFoodDelta?: number;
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
  | 'dropoff'
  | 'breakdown'
  | 'done';
type RoadEvent = 'clear' | 'rain' | 'jam' | 'chatty';
type FreelanceTaskType = 'desain' | 'ketik' | 'edit';
type FreelancePhase = 'typing' | 'offer' | 'rejected' | 'work' | 'angry' | 'paid';

const PASSENGER_LINES = [
  'Kak buruan dikit ya, udah telat masuk kelas nih!',
  'Lewat jalan tikus aja kak biar gak kena lampu merah.',
  'Santai aja kak bawanya, saya gak buru-buru kok.',
  'Kak, kalau ujan berteduh bentar gapapa ya.',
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

const KETIK_CAPTIONS = [
  'akhir bulan tetep estetik walau saldo kritis',
  'kerja keras dulu biar bisa beli kopi tanpa liat harga',
  'overthinking jam dua pagi ditemani mie rebus hangat',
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

  // Ngojek state
  const [ngojekPhase, setNgojekPhase] = useState<NgojekPhase>('searching');
  const [offerSecs, setOfferSecs] = useState(10);
  const [roadEvent, setRoadEvent] = useState<RoadEvent>('clear');
  const [hornCount, setHornCount] = useState(0);
  const [rideProgress, setRideProgress] = useState(0);
  const [breakdownChecked, setBreakdownChecked] = useState(false);
  const [passengerQuote, setPassengerQuote] = useState('');
  const [ngojekReward, setNgojekReward] = useState({ fare: 0, tip: 0, stars: 5 });

  // Freelance state
  const [flType, setFlType] = useState<FreelanceTaskType>('desain');
  const [flPhase, setFlPhase] = useState<FreelancePhase>('typing');
  const [flPay, setFlPay] = useState(150000);
  const [flNegoUsed, setFlNegoUsed] = useState(false);
  const [flClientNote, setFlClientNote] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [ketikInput, setKetikInput] = useState('');
  const [ketikTarget, setKetikTarget] = useState(KETIK_CAPTIONS[0]);
  const [ketikTimer, setKetikTimer] = useState(25);
  const [spottedDiffs, setSpottedDiffs] = useState<number[]>([]);
  const [designSetIdx, setDesignSetIdx] = useState(0);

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

  // Kurir Paket state
  const [kurirRound, setKurirRound] = useState(1);
  const [kurirProgress, setKurirProgress] = useState(0);
  const [kurirStage, setKurirStage] = useState<'drive' | 'detour' | 'delivered' | 'done'>('drive');
  const [kurirBonusTip, setKurirBonusTip] = useState(0);
  const [kurirDetourChecked, setKurirDetourChecked] = useState(false);

  const isSickToday = state.cannotWorkOnDay === state.day;
  const isOjolBannedToday = state.ojolBannedOnDay === state.day;
  const canWork = !isSickToday && state.energy >= 12 && state.battery >= 10;
  const baristaUnlocked =
    state.day >= 5 ||
    state.baristaUnlocked ||
    Boolean(state.allLevelsUnlocked) ||
    isFreeBuyActive(state);

  // --- NGOJEK LOGIC ---
  const startNgojek = () => {
    setMode('ngojek');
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
      }, 2200);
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
        setPassengerQuote(
          PASSENGER_LINES[Math.floor(Math.random() * PASSENGER_LINES.length)]
        );
        const events: RoadEvent[] = ['clear', 'rain', 'jam', 'chatty'];
        setRoadEvent(events[Math.floor(Math.random() * events.length)]);
        setHornCount(0);
        setRideProgress(0);
        setBreakdownChecked(false);
        setNgojekPhase('dropoff');
      }, 2200);
      return () => clearTimeout(t);
    }
    if (ngojekPhase === 'dropoff') {
      if (roadEvent === 'jam' && hornCount < 3) return;
      if (!breakdownChecked && rideProgress >= 42 && rideProgress < 55) {
        setBreakdownChecked(true);
        if (Math.random() < 0.25) {
          setNgojekPhase('breakdown');
          return;
        }
      }
      if (rideProgress >= 100) {
        const fare = 24000 + Math.floor(Math.random() * 14) * 1000;
        const tip =
          Math.random() < 0.5 ? 5000 + Math.floor(Math.random() * 5) * 1000 : 0;
        setNgojekReward({ fare, tip, stars: 5 });
        onJobComplete({
          title: 'Tarikan Ngojek Selesai',
          money: fare + tip,
          energyCost: 11,
          batteryCost: 6,
          quotaCost: 4,
          minutes: 35,
          overthinkDelta: -2,
        });
        setNgojekPhase('done');
        return;
      }
      const stepMs = roadEvent === 'rain' ? 220 : 140;
      const t = setTimeout(() => setRideProgress((p) => Math.min(100, p + 6)), stepMs);
      return () => clearTimeout(t);
    }
  }, [mode, ngojekPhase, offerSecs, roadEvent, hornCount, rideProgress, breakdownChecked]);

  // --- FREELANCE LOGIC ---
  const startFreelance = () => {
    const types: FreelanceTaskType[] = ['desain', 'ketik', 'edit'];
    const picked = types[Math.floor(Math.random() * types.length)];
    const isAgency = state.careerPath === 'agency_tetap';
    const basePay = isAgency
      ? 320000
      : picked === 'desain'
        ? 160000
        : picked === 'edit'
          ? 140000
          : 125000;
    setMode('freelance');
    setFlType(picked);
    setFlPhase('typing');
    setFlPay(basePay);
    setFlNegoUsed(false);
    setFlClientNote('');
    setSelectedColors([]);
    setKetikInput('');
    setKetikTarget(KETIK_CAPTIONS[Math.floor(Math.random() * KETIK_CAPTIONS.length)]);
    setKetikTimer(25);
    setSpottedDiffs([]);
    setDesignSetIdx(Math.floor(Math.random() * DESIGN_PALETTES.length));
  };

  useEffect(() => {
    if (mode !== 'freelance') return;
    if (flPhase === 'typing') {
      const t = setTimeout(() => setFlPhase('offer'), 1600);
      return () => clearTimeout(t);
    }
    if (flPhase === 'work' && flType === 'ketik' && ketikTimer > 0) {
      const t = setTimeout(() => setKetikTimer((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [mode, flPhase, flType, ketikTimer]);

  const finishFreelance = () => {
    if (!state.clientLostForever && state.careerPath !== 'agency_tetap' && Math.random() < 0.25) {
      setFlPhase('angry');
      return;
    }
    const label =
      state.careerPath === 'agency_tetap'
        ? 'Project Agency Tetap'
        : `Transfer Freelance (${flType.toUpperCase()})`;
    onJobComplete({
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
    const basePay = (isOwner ? 120000 : 45000) + totalBonus;
    setWarungEarned(basePay);
    onJobComplete({
      title: isOwner ? 'Omzet Bersih Warung Sendiri' : 'Gaji Shift Jaga Warung',
      money: basePay,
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
    setBaristaBonusTip(extraTip);
    setBaristaGotFreeCoffee(gotCoffee);
    onJobComplete({
      title: 'Shift Barista Coffee Shop',
      money: 60000 + extraTip,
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
      onJobComplete({
        title: 'Shift Kasir Minimarket',
        money: 50000,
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
      setKurirBonusTip(tip);
      onJobComplete({
        title: 'Antar Paket Kurir Express',
        money: 40000 + tip,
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

  // --- RENDER MENU ---
  if (mode === 'menu') {
    const isAgency = state.careerPath === 'agency_tetap';
    const isWarungOwner = state.careerPath === 'pemilik_warung';

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="glass-card-3d p-4">
          <h2 className="text-base title-3d">
            {isAgency
              ? 'Kerja & Karir Staf Agency'
              : isWarungOwner
                ? 'Kelola Warung & Kerja Sampingan'
                : 'Kerja Serabutan Hari Ini'}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Pilih kerjaan 3D interaktif buat isi saldo M-Banking kamu.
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
          {/* 1. Ngojek */}
          <button
            type="button"
            disabled={!canWork || isOjolBannedToday}
            onClick={startNgojek}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-lime-200 to-green-300 text-[#365314] flex items-center justify-center shrink-0 shadow-sm">
              <Bike className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Ngojek Online</h3>
                <span className="text-[11px] font-extrabold text-emerald-700">Rp 25rb–40rb</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {isOjolBannedToday
                  ? 'Akun lagi kena suspend 1 hari gara-gara batalin orderan.'
                  : 'Narik di jalan raya 3D, lewatin hujan & macet, dapetin ongkos + tip.'}
              </p>
            </div>
          </button>

          {/* 2. Freelance */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startFreelance}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-200 to-blue-300 text-sky-900 flex items-center justify-center shrink-0 shadow-sm">
              <Laptop className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {isAgency ? 'Project Staf Tetap Agency' : 'Freelance Desain & Konten'}
                </h3>
                <span className="text-[11px] font-extrabold text-sky-700">
                  {isAgency ? 'Rp 320rb' : 'Rp 125rb+'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {isAgency
                  ? 'Kerjain brief tetap Agency berbayar tinggi di meja kerja 3D.'
                  : 'Nego harga di HP meja, lalu beresin project desain, ketik, atau edit.'}
              </p>
            </div>
          </button>

          {/* 3. Jaga Warung */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startWarung}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-200 to-orange-300 text-amber-900 flex items-center justify-center shrink-0 shadow-sm">
              <Store className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">
                  {isWarungOwner ? 'Kelola Warung Sendiri' : 'Jaga Warung Tante'}
                </h3>
                <span className="text-[11px] font-extrabold text-amber-700">
                  {isWarungOwner ? 'Rp 120rb+' : 'Rp 45rb+'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Layani pembeli di konter warung 3D, ambil belanjaan langsung dari rak.
              </p>
            </div>
          </button>

          {/* 4. Barista (Unlocks Day 5 or Adit Story or Owner Unlock All) */}
          <button
            type="button"
            disabled={!canWork || !baristaUnlocked}
            onClick={startBarista}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-60 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-800 to-amber-950 text-amber-100 flex items-center justify-center shrink-0 shadow-sm">
              {baristaUnlocked ? <Coffee className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Barista Coffee Shop</h3>
                <span className="text-[11px] font-extrabold text-amber-800">
                  {baristaUnlocked ? 'Rp 60rb + Tip' : 'Terkunci 🔒'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {baristaUnlocked
                  ? 'Racik kopi kekinian di kafe 3D, dengerin curhat pelanggan & dapat kopi gratis!'
                  : 'Terbuka mulai Hari ke-5 atau lewat ajakan kerja bareng Adit.'}
              </p>
            </div>
          </button>

          {/* 5. Kasir Minimarket */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startKasir}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Kasir Minimarket</h3>
                <span className="text-[11px] font-extrabold text-blue-700">Rp 50rb</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Scan belanjaan pelanggan di meja kasir 3D lalu konfirmasi total struk POS.
              </p>
            </div>
          </button>

          {/* 6. Kurir Paket */}
          <button
            type="button"
            disabled={!canWork}
            onClick={startKurir}
            className="w-full text-left glass-card-3d glass-card-hover disabled:opacity-50 p-4 flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Package className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827]">Kurir Paket Express</h3>
                <span className="text-[11px] font-extrabold text-orange-700">Rp 40rb + Tip</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Bawa kardus paket di motor 3D keliling komplek, antar cepat ke alamat tujuan.
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // --- RENDER NGOJEK 3D ---
  if (mode === 'ngojek') {
    const isRaining = ngojekPhase === 'dropoff' && roadEvent === 'rain';
    const isJammed = ngojekPhase === 'dropoff' && roadEvent === 'jam' && hornCount < 3;
    const isMoving =
      ngojekPhase === 'searching' ||
      ngojekPhase === 'pickup' ||
      (ngojekPhase === 'dropoff' && !isJammed);

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Ngojek Online</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

        <NgojekRoad3D
          isMoving={isMoving}
          isRaining={isRaining}
          isJammed={isJammed || ngojekPhase === 'breakdown'}
          showOrderPin={ngojekPhase === 'offer'}
          isSearching={ngojekPhase === 'searching'}
        />

        {ngojekPhase === 'searching' && (
          <div className="glass-card-3d p-4 text-center space-y-2">
            <p className="text-sm font-bold text-[#111827]">Mencari penumpang</p>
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
              <span className="text-xs font-extrabold text-orange-600 uppercase">
                Orderan Masuk!
              </span>
              <span className="text-xs font-extrabold bg-orange-100 text-orange-800 px-2.5 py-1 rounded-lg tabular-nums">
                {offerSecs} detik
              </span>
            </div>
            <p className="text-sm font-bold text-[#111827]">
              Jemput di Halte Kos Mawar → Stasiun Kota
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('menu')}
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
              onClick={startNgojek}
              className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Cari Orderan Lagi
            </button>
          </div>
        )}

        {ngojekPhase === 'pickup' && (
          <div className="glass-card-3d p-4 text-center">
            <p className="text-sm font-bold text-[#111827]">
              Lagi meluncur ke titik jemput penumpang...
            </p>
          </div>
        )}

        {ngojekPhase === 'breakdown' && (
          <div className="glass-card-3d p-4 space-y-3 pop-3d border-amber-200">
            <div className="flex items-center gap-2 text-amber-700">
              <Wrench className="w-5 h-5 shrink-0" />
              <p className="text-sm font-extrabold">Waduh! Motor Mogok di Tengah Jalan</p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mesin tiba-tiba mati pas bawa penumpang. Penumpang udah ngeliatin jam tangannya.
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
                    'Motor sempat mogok saat ngojek, untung dibantu temen kos dorong sampai bengkel.'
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
              <span className="font-bold text-[#111827] block mb-0.5">Penumpang:</span>
              "{passengerQuote}"
            </div>

            {roadEvent === 'chatty' && (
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
                  <span>Mengantar ke tujuan...</span>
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
            <h3 className="text-base font-extrabold text-[#111827]">Penumpang Sampai!</h3>
            <div className="bg-lime-50 rounded-xl p-3 text-xs space-y-1">
              <p className="font-bold text-[#111827]">
                Ongkos masuk: {formatRupiah(ngojekReward.fare)}
              </p>
              {ngojekReward.tip > 0 && (
                <p className="font-bold text-pink-600">
                  + Tip Penumpang: {formatRupiah(ngojekReward.tip)}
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
                onClick={startNgojek}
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

  // --- RENDER FREELANCE 3D ---
  if (mode === 'freelance') {
    const palette = DESIGN_PALETTES[designSetIdx];
    const deskPhase = flPhase === 'angry' ? 'work' : flPhase;

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center justify-between">
          <h2 className="text-base title-3d">Meja Kerja Freelance</h2>
          <button
            type="button"
            onClick={() => setMode('menu')}
            className="px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Keluar
          </button>
        </div>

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
                Minta Maaf & Revisi Gratis ({formatRupiah(Math.round(flPay * 0.8))})
              </button>
              <button
                type="button"
                onClick={() => {
                  const full = Math.random() < 0.55;
                  const finalPay = full ? flPay : Math.round(flPay * 0.5);
                  onJobComplete({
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
                Blokir Klien (Gak Dibayar & Hilang 1 Klien)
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
            palette={palette}
            selectedColors={selectedColors}
            onToggleColor={(hex) => {
              const active = selectedColors.includes(hex);
              const next = active
                ? selectedColors.filter((c) => c !== hex)
                : [...selectedColors, hex].slice(0, 3);
              setSelectedColors(next);
              if (next.length === 3 && palette.target.every((t) => next.includes(t))) {
                finishFreelance();
              }
            }}
            ketikTarget={ketikTarget}
            ketikInput={ketikInput}
            ketikTimer={ketikTimer}
            onChangeKetik={(val) => {
              setKetikInput(val);
              if (val.trim().toLowerCase() === ketikTarget) {
                finishFreelance();
              }
            }}
            onSubmitKetikLate={finishFreelance}
            spottedDiffs={spottedDiffs}
            onSpotDiff={(idx) => {
              const next = spottedDiffs.includes(idx)
                ? spottedDiffs
                : [...spottedDiffs, idx];
              setSpottedDiffs(next);
              if (next.length === 3) finishFreelance();
            }}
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
            onRetrySearch={startFreelance}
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
              Racik berurutan: <strong className="text-[#111827]">Biji Kopi → Susu Segar → Es Batu → Shaker</strong>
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
              +{formatRupiah(60000 + baristaBonusTip)}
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
              +{formatRupiah(50000)}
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
              +{formatRupiah(40000 + kurirBonusTip)}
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
