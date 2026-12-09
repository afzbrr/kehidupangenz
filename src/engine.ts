import {
  CAST_NEIGHBORS,
  CHAT_SCRIPTS,
  CONTACT_META,
  DAILY_MYSTERIES,
  DECOR_ITEMS,
  HOUSING_LEVELS,
  NEIGHBOR_SECRET_POOLS,
  SOSMED_TEMPLATES,
} from './data';
import {
  ADIT_RANDOM_STORIES,
  KOSAN_CHALLENGES,
  SECRET_ADMIRER_CHAPTERS,
  STORY_CHAPTERS,
} from './storiesAndChallenges';
import type {
  ActiveChallenge,
  AditRandomChoice,
  AditRandomStory,
  BankTx,
  CastCharacterId,
  ChatChoice,
  ChatMessage,
  ContactId,
  DelayedConsequence,
  FeedPost,
  GameState,
  Gender,
  JobKey,
  JobRankEntry,
  KosanChallengeDef,
  KosanChallengeKind,
  LockNotif,
  MysteryNote,
  NeighborId,
  NeighborProfile,
  ReputationLabel,
  SecretAdmirerChapter,
  SecretAdmirerChoice,
  StoryChapter,
  StoryChoice,
} from './types';

export const SAVE_KEY = 'kehidupan_genz_save';
export const PLAYER_NAME_KEY = 'player_name';
export const PLAYER_GENDER_KEY = 'player_gender';
export const STATE_VERSION = 8;
export const OWNER_UNLIMITED_AMOUNT = 999999999;

export interface JobRankInfo {
  rank: number;
  title: string;
  multiplier: number;
  nextAtShifts: number | null;
}

export const JOB_RANK_TIERS: { minShifts: number; rank: number; title: string; multiplier: number }[] = [
  { minShifts: 0, rank: 1, title: 'Pemula', multiplier: 1.0 },
  { minShifts: 2, rank: 2, title: 'Terampil', multiplier: 1.2 },
  { minShifts: 5, rank: 3, title: 'Senior', multiplier: 1.45 },
  { minShifts: 9, rank: 4, title: 'Pro', multiplier: 1.75 },
  { minShifts: 14, rank: 5, title: 'Master', multiplier: 2.1 },
];

export function getJobRankInfo(shifts: number): JobRankInfo {
  let current = JOB_RANK_TIERS[0];
  let nextAtShifts: number | null = JOB_RANK_TIERS[1].minShifts;
  for (let i = 0; i < JOB_RANK_TIERS.length; i++) {
    if (shifts >= JOB_RANK_TIERS[i].minShifts) {
      current = JOB_RANK_TIERS[i];
      nextAtShifts = JOB_RANK_TIERS[i + 1] ? JOB_RANK_TIERS[i + 1].minShifts : null;
    }
  }
  return {
    rank: current.rank,
    title: current.title,
    multiplier: current.multiplier,
    nextAtShifts,
  };
}

export function scaleJobPay(baseAmount: number, shifts: number): number {
  const { multiplier } = getJobRankInfo(shifts);
  return Math.round((baseAmount * multiplier) / 500) * 500;
}

export function createDefaultJobProgress(): Record<JobKey, JobRankEntry> {
  return {
    ngojek: { shifts: 0, rank: 1 },
    freelance: { shifts: 0, rank: 1 },
    warung: { shifts: 0, rank: 1 },
    barista: { shifts: 0, rank: 1 },
    kasir: { shifts: 0, rank: 1 },
    kurir: { shifts: 0, rank: 1 },
  };
}

export function savePlayerIdentity(name: string, gender: Gender): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.trim());
    localStorage.setItem(PLAYER_GENDER_KEY, gender);
  } catch {
    // ignore storage errors
  }
}

export function loadPlayerIdentity(): { name: string; gender: Gender } | null {
  try {
    const name = localStorage.getItem(PLAYER_NAME_KEY)?.trim() || '';
    const gender = localStorage.getItem(PLAYER_GENDER_KEY);
    if (name.length < 2 || (gender !== 'cowok' && gender !== 'cewek')) {
      return null;
    }
    return { name, gender };
  } catch {
    return null;
  }
}

export function clearPlayerIdentity(): void {
  try {
    localStorage.removeItem(PLAYER_NAME_KEY);
    localStorage.removeItem(PLAYER_GENDER_KEY);
  } catch {
    // ignore
  }
}

const FX_CLAIM_KEY = 'fx_v3';
const FX_SLOT_KEY = 'fx_did';
const FX_REF_KEY = 'fx_ref_v3';
const FX_DIGEST = '8bfad870_7bd8bb1a';

function hashFxCode(raw: string): string {
  try {
    const encoded = btoa(raw);
    let h1 = 0x811c9dc5;
    let h2 = 5381;
    for (let i = 0; i < encoded.length; i++) {
      const c = encoded.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 = ((h2 << 5) + h2) ^ c;
    }
    return (
      (h1 >>> 0).toString(16).padStart(8, '0') +
      '_' +
      (h2 >>> 0).toString(16).padStart(8, '0')
    );
  } catch {
    return '';
  }
}

export function ensureDeviceOwnerStorage(): { claimed: boolean; slotId: string } {
  try {
    let slotId = localStorage.getItem(FX_SLOT_KEY);
    if (!slotId) {
      const rand = Math.random().toString(16).slice(2, 8).padEnd(6, '0');
      slotId = `hp-${rand}`;
      localStorage.setItem(FX_SLOT_KEY, slotId);
    }

    let claimed = localStorage.getItem(FX_CLAIM_KEY);
    if (claimed === null) {
      // One-time owner lock reset from legacy fx_v2 so Owner Faiz starts fresh from Onboarding
      localStorage.removeItem('fx_v2');
      localStorage.removeItem('fx_ref');
      const existingName = (localStorage.getItem(PLAYER_NAME_KEY) || '').trim().toLowerCase();
      if (existingName === 'faiz') {
        localStorage.removeItem(SAVE_KEY);
        localStorage.removeItem(PLAYER_NAME_KEY);
        localStorage.removeItem(PLAYER_GENDER_KEY);
      }
      claimed = '0';
      localStorage.setItem(FX_CLAIM_KEY, '0');
    }

    const hasValidRef = Boolean(localStorage.getItem(FX_REF_KEY));
    if (claimed === '1' && !hasValidRef) {
      claimed = '0';
      localStorage.setItem(FX_CLAIM_KEY, '0');
    }
    if (claimed !== '0' && claimed !== '1') {
      claimed = '0';
      localStorage.setItem(FX_CLAIM_KEY, '0');
    }
    return { claimed: claimed === '1', slotId };
  } catch {
    return { claimed: false, slotId: 'hp-local0' };
  }
}

export function isDeviceOwnerClaimed(): boolean {
  return ensureDeviceOwnerStorage().claimed;
}

function matchesFxDigest(code: string): string | null {
  const dExact = hashFxCode(code);
  if (dExact === FX_DIGEST) return dExact;
  const dTrimmed = hashFxCode(code.trim());
  if (dTrimmed === FX_DIGEST) return dTrimmed;
  return null;
}

export function tryClaimDeviceOwner(
  playerName: string,
  code: string
): { ok: boolean; slotId: string } {
  const { claimed, slotId } = ensureDeviceOwnerStorage();
  if (claimed) {
    return { ok: false, slotId };
  }
  const digest = matchesFxDigest(code);
  if (!digest) {
    return { ok: false, slotId };
  }
  try {
    localStorage.setItem(FX_CLAIM_KEY, '1');
    localStorage.setItem(FX_REF_KEY, `${digest}:${btoa(playerName.trim())}`);
  } catch {
    // ignore storage errors
  }
  return { ok: true, slotId };
}

export function tryVerifyAndActivateOwner(
  state: GameState,
  code: string
): { ok: boolean; state: GameState } {
  if (state.playerName.trim().toLowerCase() !== 'faiz') {
    return { ok: false, state };
  }
  const digest = matchesFxDigest(code);
  if (!digest) {
    return { ok: false, state };
  }
  const { slotId } = ensureDeviceOwnerStorage();
  try {
    localStorage.setItem(FX_CLAIM_KEY, '1');
    localStorage.setItem(FX_REF_KEY, `${digest}:${btoa(state.playerName.trim())}`);
  } catch {
    // ignore storage errors
  }
  return {
    ok: true,
    state: {
      ...state,
      fxFlag: true,
      fxSlot: slotId,
      fxUnlimited: true,
      fxFreeBuy: true,
      allLevelsUnlocked: true,
      baristaUnlocked: true,
      money: OWNER_UNLIMITED_AMOUNT,
      bankHistory: addBankTx(
        state.bankHistory,
        'Aktivasi Mode Owner Unlimited',
        OWNER_UNLIMITED_AMOUNT,
        state.minuteOfDay,
        state.day
      ),
    },
  };
}

export function releaseDeviceOwnerLock(): void {
  try {
    localStorage.setItem(FX_CLAIM_KEY, '0');
    localStorage.removeItem(FX_REF_KEY);
  } catch {
    // ignore
  }
}

export function isTrueOwner(state: GameState | null | undefined): boolean {
  if (!state) return false;
  if (!state.fxFlag || !state.fxSlot) return false;
  const { claimed, slotId } = ensureDeviceOwnerStorage();
  return claimed && state.fxSlot === slotId;
}

export function isOwnerUnlimitedActive(state: GameState | null | undefined): boolean {
  return isTrueOwner(state) && Boolean(state?.fxUnlimited);
}

export function isFreeBuyActive(state: GameState | null | undefined): boolean {
  return isTrueOwner(state) && Boolean(state?.fxFreeBuy);
}

export function enforceOwnerMoney(state: GameState): GameState {
  if (isOwnerUnlimitedActive(state) && state.money !== OWNER_UNLIMITED_AMOUNT) {
    return { ...state, money: OWNER_UNLIMITED_AMOUNT };
  }
  return state;
}

const DAY_NAMES = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function formatTimeStr(minuteOfDay: number): string {
  const m = ((Math.floor(minuteOfDay) % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function getTimePeriod(minuteOfDay: number): string {
  const h = Math.floor((((minuteOfDay % 1440) + 1440) % 1440) / 60);
  if (h >= 6 && h < 10) return 'PAGI';
  if (h >= 10 && h < 15) return 'SIANG';
  if (h >= 15 && h < 19) return 'SORE';
  if (h >= 19 && h < 23) return 'MALEM';
  return 'TIDUR';
}

export function getDayName(day: number): string {
  return DAY_NAMES[(day + 0) % 7];
}

export function getWeekNumber(day: number): number {
  return Math.max(1, Math.ceil(day / 7));
}

export function getMonthNumber(day: number): number {
  return Math.max(1, Math.ceil(day / 30));
}

export function formatRupiah(amount: number): string {
  const neg = amount < 0;
  const abs = Math.abs(Math.round(amount));
  return `${neg ? '-' : ''}Rp ${abs.toLocaleString('id-ID')}`;
}

export function getHousing(level: number) {
  return HOUSING_LEVELS[clamp(level - 1, 0, HOUSING_LEVELS.length - 1)];
}

export function getReputationLabel(state: GameState): ReputationLabel {
  if (state.refusedHelpCount >= 2 && state.reputationScore < 45) return 'Pelit';
  if (state.reputationScore >= 65) return 'Baik';
  if (state.reputationScore < 40) return 'Cuek';
  return 'Biasa';
}

export function getContactDisplayName(state: GameState, contactId: ContactId): string {
  if (contactId === 'ibu_kos') return CONTACT_META.ibu_kos.name;
  if (contactId === 'bos') return CONTACT_META.bos.name;
  const n = state.neighbors[contactId];
  if (!n) return CONTACT_META[contactId].name;
  if (n.movedOut) return `${n.roleLabel} (Kosong)`;
  if (n.nameUnlocked) return `${n.secretName} - ${n.roleLabel}`;
  return CONTACT_META[contactId].name;
}

export function getContactShortName(state: GameState, contactId: ContactId): string {
  if (contactId === 'ibu_kos') return 'Ibu Kos';
  if (contactId === 'bos') return 'Bos Freelance';
  const n = state.neighbors[contactId];
  if (!n) return CONTACT_META[contactId].name;
  if (n.movedOut) return `${n.roleLabel} (Kosong)`;
  if (n.nameUnlocked) return n.secretName;
  return CONTACT_META[contactId].name;
}

export function getNeighborBadge(n: NeighborProfile): string {
  if (n.movedOut) return 'Udah pindah';
  if (n.isDating) return 'Pacar';
  if (n.nameUnlocked) return 'Udah akrab';
  if (n.interactions >= 2 || n.closeness >= 30) return 'Sering ketemu';
  if (n.interactions >= 1 || n.closeness >= 12) return 'Baru kenal';
  return 'Belum kenalan';
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeFeedForDay(day: number): FeedPost[] {
  return SOSMED_TEMPLATES.map((tpl, idx) => ({
    ...tpl,
    id: `post_d${day}_${idx}`,
    likes: 8 + ((day * 7 + idx * 13) % 45),
    liked: false,
  }));
}

export function addBankTx(
  history: BankTx[],
  title: string,
  amount: number,
  minuteOfDay: number,
  day: number
): BankTx[] {
  if (amount === 0) return history;
  const tx: BankTx = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    amount,
    timeStr: formatTimeStr(minuteOfDay),
    day,
  };
  return [tx, ...history].slice(0, 40);
}

export function addDiaryNote(
  notes: MysteryNote[],
  day: number,
  title: string,
  body: string,
  source: MysteryNote['source']
): MysteryNote[] {
  if (notes.some((n) => n.day === day && n.title === title)) return notes;
  return [{ day, title, body, source }, ...notes];
}

export function createInitialState(
  playerName: string,
  gender: Gender,
  fxFlag = false,
  fxSlot: string | null = null
): GameState {
  ensureDeviceOwnerStorage();
  const pool = NEIGHBOR_SECRET_POOLS[gender];
  const makeNeighbor = (
    id: NeighborId,
    roleLabel: string,
    defaultSub: string,
    roleEmoji: string
  ): NeighborProfile => {
    const p = pool[id];
    const resolvedSecretName =
      id === 'sebelah' ? 'Adit' : id === 'depan' ? 'Dito' : pickRandom(p.names);
    const resolvedGender: Gender =
      id === 'sebelah' || id === 'depan'
        ? 'cowok'
        : gender === 'cewek'
          ? 'cowok'
          : 'cewek';
    const resolvedUnlocked = id === 'sebelah' || id === 'depan';
    return {
      id,
      secretName: resolvedSecretName,
      gender: resolvedGender,
      roleLabel,
      defaultSub,
      personality: p.personality,
      avatarUrl: p.avatar,
      roleEmoji,
      closeness: 0,
      interactions: 0,
      nameUnlocked: resolvedUnlocked,
      isDating: false,
      movedOut: false,
      lastPlayerReplyDay: 1,
      lastNpcMsgDay: 1,
      hasPendingReply: id === 'sebelah',
    };
  };

  const neighbors: Record<NeighborId, NeighborProfile> = {
    sebelah: makeNeighbor(
      'sebelah',
      'Kamar 05',
      'Sering denger masak malem-malem, belum pernah ngobrol',
      '🏠'
    ),
    warung: makeNeighbor(
      'warung',
      'Warung 24 Jam',
      'Yang jaga warung depan, hafal pesanan anak kos',
      '🍜'
    ),
    depan: makeNeighbor(
      'depan',
      'Kamar 03',
      'Sering berangkat pagi, suka cari kerjaan bareng',
      '🛵'
    ),
  };

  const firstSebelah = CHAT_SCRIPTS.sebelah[0];
  const ibuRentChoices: ChatChoice[] = [
    {
      id: 'rent_pay_d1',
      text: 'Siap Bu, ini aku bayar lunas Rp 500.000 sekarang',
      replyFromNpc: 'Alhamdulillah, makasih banyak ya dek! Cepet banget langsung lunas, kamar aman buat sebulan ke depan.',
      reputationDelta: 10,
      overthinkDelta: -5,
      challengeOutcomeTag: 'pay_kos_500k',
    },
    {
      id: 'rent_delay_d1',
      text: 'Bu, boleh dicicil/tunda besok? Aku lagi kejar kerjaan hari ini',
      replyFromNpc: 'Oke deh Ibu kasih waktu sampe besok sore ya, jangan lupa langsung dilunasi biar gak kegembok.',
      reputationDelta: -4,
      overthinkDelta: 4,
      challengeOutcomeTag: 'delay_kos_500k',
    },
  ];

  const initialMessages: ChatMessage[] = [
    {
      id: 'init_ibu',
      contactId: 'ibu_kos',
      sender: 'npc',
      text: `Pagi ${playerName}, selamat datang di Kos Mawar Kamar 04. Oh iya, uang kos bulan pertama Rp 500.000 ditunggu sampai jam 18:00 ya dek.`,
      timeStr: '06:00',
      day: 1,
      read: false,
    },
    {
      id: 'init_sebelah',
      contactId: 'sebelah',
      sender: 'npc',
      text: firstSebelah.message,
      timeStr: '06:02',
      day: 1,
      read: false,
    },
    {
      id: 'init_warung',
      contactId: 'warung',
      sender: 'npc',
      text: `Eh anak baru Kamar 04 ya? Kalau laper atau butuh kopi tengah malem, warung depan buka 24 jam kok.`,
      timeStr: '06:05',
      day: 1,
      read: false,
    },
    {
      id: 'init_depan',
      contactId: 'depan',
      sender: 'npc',
      text: `Salam kenal Kamar 04! Aku Dito dari Kamar 03. Kapan-kapan kalau butuh temen narik atau info freelance kabarin aja.`,
      timeStr: '06:08',
      day: 1,
      read: true,
    },
    {
      id: 'init_bos',
      contactId: 'bos',
      sender: 'npc',
      text: `Halo ${playerName}, kalau lagi butuh tambahan pemasukan, cek tab Kerja bagian Freelance ya. Banyak project desain & edit kreatif!`,
      timeStr: '06:10',
      day: 1,
      read: true,
    },
  ];

  const lockNotifs: LockNotif[] = [
    {
      id: 'ln_ibu',
      app: 'WhatsApp',
      title: 'Ibu Kos',
      body: 'Uang kos bulan pertama Rp 500.000 ditunggu sampai jam 18:00 ya dek.',
      timeStr: '06:00',
      targetTab: 'chat',
      targetContact: 'ibu_kos',
    },
    {
      id: 'ln_sebelah',
      app: 'WhatsApp',
      title: 'Adit (Kamar 05)',
      body: 'Sorry banget kalau tadi kedengeran suara wajan dari sebelah...',
      timeStr: '06:02',
      targetTab: 'chat',
      targetContact: 'sebelah',
    },
    {
      id: 'ln_shopee',
      app: 'Shopee',
      title: 'Shopee Express',
      body: 'Promo perabot kamar kos hemat ongkir hari ini di Toko Kos!',
      timeStr: '06:04',
      targetTab: 'hp',
      targetHpApp: 'toko',
    },
  ];

  const initialChallenge: ActiveChallenge = {
    id: 'bayar_kos_d1',
    type: 'bayar_kos',
    title: 'Bayar Sewa Kos Bulanan',
    deadlineText: 'Ditunggu sampai jam 18:00',
    deadlineDay: 1,
    deadlineMinute: 18 * 60,
    resolved: false,
    contactId: 'ibu_kos',
    amountDue: 500000,
  };

  return {
    version: STATE_VERSION,
    started: true,
    locked: false,
    playerName,
    gender,
    fxFlag,
    fxSlot,
    fxUnlimited: Boolean(fxFlag),
    fxFreeBuy: Boolean(fxFlag),
    allLevelsUnlocked: Boolean(fxFlag),
    day: 1,
    minuteOfDay: 360, // 06:00
    lastTickAt: Date.now(),
    money: fxFlag ? OWNER_UNLIMITED_AMOUNT : 150000,
    energy: 80,
    overthinking: 20,
    battery: 82,
    quota: 80,
    reputationScore: 55,
    refusedHelpCount: 0,
    housingLevel: 1,
    ownedDecor: [],
    fridgeFoodCount: 0,
    fridgeHasSecretNote: false,
    catPetCountToday: 0,
    lastCatPetDay: 0,
    catAwayUntilDay: 0,
    rentPaidMonth: 0,
    currentMonthlyRent: 500000,
    doorLockedUntilMinute: 0,
    completedStoryIds: [],
    storyMoodScore: 0,
    broke2AmRule: false,
    baristaUnlocked: Boolean(fxFlag),
    aditMoveScheduledDay: 0,
    lastAditStoryId: null,
    lastRandomCharacterId: null,
    nextAditStoryAt: Date.now() + 14000,
    characterCloseness: {
      adit: 0,
      saka: 0,
      dito: 0,
      naya: 0,
      rara: 0,
      kirana: 0,
    },
    secretAdmirer: {
      stage: 0,
      lastTriggeredDay: 0,
      revealed: false,
      admirerCharId: gender === 'cewek' ? 'saka' : 'naya',
      admirerGender: gender === 'cewek' ? 'cowok' : 'cewek',
      closeness: 0,
      savedPolaroid: false,
    },
    sosmedFollowers: 120,
    kosanChallenge: {
      currentId: 'bayar_kos',
      accepted: false,
      progress: 0,
      completedReadyToClaim: false,
      snoozedUntilTotalMin: 0,
      lastCheckedDay: 1,
      hadExpensiveSpendToday: false,
      wentOut2AmToday: false,
    },
    completedChallengeHistory: [],
    jobProgress: createDefaultJobProgress(),
    tutorialDone: false,
    activeChallenge: initialChallenge,
    completedChallengeIds: [],
    triggeredPlotTwists: [],
    delayedConsequences: [],
    careerPath: 'serabutan',
    cannotWorkOnDay: 0,
    ojolBannedOnDay: 0,
    clientLostForever: false,
    tanggalTuaStartDay: 0,
    discoveredMysteries: [],
    mysteryNotes: [
      {
        day: 1,
        title: 'Hari Pertama Ngekos di Kos Mawar',
        body: fxFlag
          ? 'Mode Owner aktif! Saldo unlimited Rp 999.999.999 & bebas beli apapun siap dipakai.'
          : `Mulai tinggal sendiri di Kamar 04 dengan sisa saldo ${formatRupiah(150000)}. Harus kejar uang kos Rp 500.000 sebelum sore.`,
        source: 'tantangan',
      },
    ],
    warungClosedUntilDay: 0,
    kamar03Mood: 'biasa',
    neighbors,
    activePartnerId: null,
    messages: initialMessages,
    pendingChoices: {
      sebelah: firstSebelah.choices,
      ibu_kos: ibuRentChoices,
    },
    unreadCounts: {
      sebelah: 1,
      warung: 1,
      ibu_kos: 1,
      depan: 0,
      bos: 0,
    },
    lockNotifs,
    lastCriticalAlertAt: 0,
    bankHistory: [
      {
        id: 'tx_init',
        title: fxFlag ? 'Saldo Owner Unlimited' : 'Sisa Uang Saku Awal Ngekos',
        amount: fxFlag ? OWNER_UNLIMITED_AMOUNT : 150000,
        timeStr: '06:00',
        day: 1,
      },
    ],
    feedPosts: makeFeedForDay(1),
    lastFeedDay: 1,
    triggeredUjianWeeks: [],
    endingReached: 'none',
    soundEnabled: true,
  };
}

export function loadGame(): GameState | null {
  const { slotId } = ensureDeviceOwnerStorage();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState & {
      rentPaidWeek?: number;
      currentWeeklyRent?: number;
    };
    if (!parsed || typeof parsed.version !== 'number' || parsed.version < 1 || !parsed.started) {
      return null;
    }
    const safeGender: Gender = parsed.gender === 'cewek' ? 'cewek' : 'cowok';
    const seb = parsed.neighbors?.sebelah
      ? {
          ...parsed.neighbors.sebelah,
          secretName: 'Adit',
          gender: 'cowok' as Gender,
          nameUnlocked: true,
        }
      : undefined;
    const dep = parsed.neighbors?.depan
      ? {
          ...parsed.neighbors.depan,
          secretName: 'Dito',
          gender: 'cowok' as Gender,
          nameUnlocked: true,
        }
      : undefined;
    const migratedNeighbors = {
      ...parsed.neighbors,
      ...(seb ? { sebelah: seb } : {}),
      ...(dep ? { depan: dep } : {}),
    };
    const defaultAdmirerCharId = safeGender === 'cewek' ? 'saka' : 'naya';
    const defaultAdmirerGender: Gender = safeGender === 'cewek' ? 'cowok' : 'cewek';
    const existingAdmirer = parsed.secretAdmirer;
    const hasOwnerFlag = Boolean(parsed.fxFlag);
    if (hasOwnerFlag) {
      try {
        localStorage.setItem(FX_CLAIM_KEY, '1');
        if (!localStorage.getItem(FX_REF_KEY)) {
          localStorage.setItem(
            FX_REF_KEY,
            `${FX_DIGEST}:${btoa((parsed.playerName || 'faiz').trim())}`
          );
        }
      } catch {
        // ignore
      }
    }
    const resolvedFxSlot = hasOwnerFlag ? slotId : parsed.fxSlot ?? null;

    const rawChallenge = parsed.kosanChallenge;
    const safeChallengeId: KosanChallengeKind =
      rawChallenge && (rawChallenge.currentId as string) === 'chat_tetangga_3'
        ? 'ojol_food_2'
        : rawChallenge?.currentId || 'bayar_kos';

    const defaultJobs = createDefaultJobProgress();
    const migratedJobs: Record<JobKey, JobRankEntry> = {
      ngojek: parsed.jobProgress?.ngojek ?? defaultJobs.ngojek,
      freelance: parsed.jobProgress?.freelance ?? defaultJobs.freelance,
      warung: parsed.jobProgress?.warung ?? defaultJobs.warung,
      barista: parsed.jobProgress?.barista ?? defaultJobs.barista,
      kasir: parsed.jobProgress?.kasir ?? defaultJobs.kasir,
      kurir: parsed.jobProgress?.kurir ?? defaultJobs.kurir,
    };

    const migrated: GameState = {
      ...parsed,
      version: STATE_VERSION,
      gender: safeGender,
      endingReached: 'none', // Endless mode: never stay locked in an ending
      fxFlag: hasOwnerFlag,
      fxSlot: resolvedFxSlot,
      fxUnlimited: hasOwnerFlag ? true : Boolean(parsed.fxUnlimited),
      fxFreeBuy: hasOwnerFlag ? true : Boolean(parsed.fxFreeBuy),
      allLevelsUnlocked: hasOwnerFlag ? true : Boolean(parsed.allLevelsUnlocked),
      money: hasOwnerFlag ? OWNER_UNLIMITED_AMOUNT : parsed.money,
      baristaUnlocked: Boolean(
        parsed.baristaUnlocked ||
          parsed.day >= 5 ||
          parsed.allLevelsUnlocked ||
          hasOwnerFlag
      ),
      rentPaidMonth:
        parsed.rentPaidMonth ??
        (parsed.rentPaidWeek && parsed.rentPaidWeek > 0 ? 1 : 0),
      currentMonthlyRent:
        parsed.currentMonthlyRent ??
        parsed.currentWeeklyRent ??
        getHousing(parsed.housingLevel || 1).monthlyRent,
      jobProgress: migratedJobs,
      tutorialDone: parsed.tutorialDone ?? true,
      kosanChallenge: rawChallenge
        ? {
            ...rawChallenge,
            currentId: safeChallengeId,
            progress:
              (rawChallenge.currentId as string) === 'chat_tetangga_3'
                ? 0
                : rawChallenge.progress,
            completedReadyToClaim:
              (rawChallenge.currentId as string) === 'chat_tetangga_3'
                ? false
                : rawChallenge.completedReadyToClaim,
          }
        : {
            currentId: 'bayar_kos',
            accepted: false,
            progress: 0,
            completedReadyToClaim: false,
            snoozedUntilTotalMin: 0,
            lastCheckedDay: parsed.day || 1,
            hadExpensiveSpendToday: false,
            wentOut2AmToday: false,
          },
      aditMoveScheduledDay: parsed.aditMoveScheduledDay ?? 0,
      lastAditStoryId: parsed.lastAditStoryId ?? null,
      lastRandomCharacterId: parsed.lastRandomCharacterId ?? null,
      nextAditStoryAt: parsed.nextAditStoryAt ?? Date.now() + 55000,
      characterCloseness: parsed.characterCloseness ?? {
        adit: seb?.closeness ?? 0,
        saka: 0,
        dito: dep?.closeness ?? 0,
        naya: 0,
        rara: 0,
        kirana: 0,
      },
      secretAdmirer: {
        stage: existingAdmirer?.stage ?? 0,
        lastTriggeredDay: existingAdmirer?.lastTriggeredDay ?? 0,
        revealed: Boolean(existingAdmirer?.revealed),
        admirerCharId: defaultAdmirerCharId,
        admirerGender: defaultAdmirerGender,
        closeness: existingAdmirer?.closeness ?? 0,
        savedPolaroid: Boolean(existingAdmirer?.savedPolaroid),
      },
      sosmedFollowers: parsed.sosmedFollowers ?? 120,
      neighbors: migratedNeighbors,
    };
    return enforceOwnerMoney(migrated);
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors silently
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    clearPlayerIdentity();
  } catch {
    // ignore
  }
}

function triggerPlotTwist1(state: GameState): GameState {
  if (state.triggeredPlotTwists.includes(1) || state.neighbors.sebelah.movedOut) {
    return state;
  }
  const next = { ...state };
  const neighbors = { ...next.neighbors };
  const sebelah = { ...neighbors.sebelah };
  sebelah.nameUnlocked = true;
  sebelah.hasPendingReply = true;
  sebelah.lastNpcMsgDay = next.day;
  neighbors.sebelah = sebelah;

  const timeStr = formatTimeStr(next.minuteOfDay);
  const msg: ChatMessage = {
    id: `twist1_${next.day}`,
    contactId: 'sebelah',
    sender: 'npc',
    text: `Makanan tadi enak gak? Maaf ya, aku tidak berani ngasih langsung. Kenalin, aku ${sebelah.secretName} dari Kamar 05.`,
    timeStr,
    day: next.day,
    read: false,
  };

  next.neighbors = neighbors;
  next.messages = [...next.messages, msg];
  next.pendingChoices = {
    ...next.pendingChoices,
    sebelah: [
      {
        id: 'tw1_a',
        text: `Lah ternyata kamu ${sebelah.secretName} yang naruh makanan?! Makasih banyak!`,
        replyFromNpc: 'Hehe iya, liat kamu baru pindahan kayaknya capek banget. Kapan-kapan makan bareng ya.',
        closenessDelta: 16,
        reputationDelta: 8,
        overthinkDelta: -8,
        toast: `Misteri pengirim makanan terungkap: ${sebelah.secretName}!`,
      },
      {
        id: 'tw1_b',
        text: 'Pantesan aromanya mirip masakan kamar sebelah haha',
        replyFromNpc: 'Ketahuan deh! Jangan lupa dimakan habis ya biar gak lemes.',
        closenessDelta: 12,
        reputationDelta: 5,
      },
      {
        id: 'tw1_c',
        text: 'Oh makasih ya, tapi lain kali ketuk pintu aja gapapa',
        replyFromNpc: 'Oke siap, nanti aku ketuk langsung biar gak bikin kaget.',
        closenessDelta: 7,
        reputationDelta: 2,
      },
    ],
  };
  next.unreadCounts = {
    ...next.unreadCounts,
    sebelah: (next.unreadCounts.sebelah || 0) + 1,
  };
  const twistNotif: LockNotif = {
    id: `ln_twist1_${next.day}`,
    app: 'WhatsApp',
    title: sebelah.secretName,
    body: 'Makanan tadi enak gak? Maaf ya, aku tidak berani ngasih langsung.',
    timeStr,
    targetTab: 'chat',
    targetContact: 'sebelah',
  };
  next.lockNotifs = [twistNotif, ...next.lockNotifs].slice(0, 5);
  next.triggeredPlotTwists = [...next.triggeredPlotTwists, 1];
  next.mysteryNotes = addDiaryNote(
    next.mysteryNotes,
    next.day,
    `Pengirim Makanan Terungkap: ${sebelah.secretName}`,
    `Ternyata penghuni Kamar 05 yang suka masak malam dan naruh makanan di depan pintu adalah ${sebelah.secretName}.`,
    'twist'
  );
  return next;
}

function triggerDailyEventsOnNewDay(state: GameState): GameState {
  let next = { ...state };
  next.doorLockedUntilMinute = 0; // reset daily door lock on new morning
  const neighbors = { ...next.neighbors };
  const messages = [...next.messages];
  const pendingChoices = { ...next.pendingChoices };
  const unreadCounts = { ...next.unreadCounts };
  const lockNotifs = [...next.lockNotifs];
  let mysteryNotes = [...next.mysteryNotes];
  const timeStr = formatTimeStr(next.minuteOfDay);

  // 0. Process Delayed Consequences scheduled for today
  const remainingDelayed: DelayedConsequence[] = [];
  next.delayedConsequences.forEach((dc) => {
    if (dc.triggerDay > next.day) {
      remainingDelayed.push(dc);
      return;
    }
    if (dc.kind === 'sebelah_bawa_makan' && !neighbors.sebelah.movedOut) {
      next.fridgeFoodCount += 2;
      const senderName = getContactShortName({ ...next, neighbors }, 'sebelah');
      messages.push({
        id: `dc_makan_${next.day}`,
        contactId: 'sebelah',
        sender: 'npc',
        text: 'Makasih banget semalem udah minjemin charger! Ini aku taruh 2 porsi lauk hangat di depan kulkas/pintu kamu ya.',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        `Bantuan Dibalas ${senderName}`,
        'Gara-gara semalem minjemin charger, pagi ini dapat 2 porsi makanan gratis.',
        'tantangan'
      );
    } else if (dc.kind === 'kucing_pulang_balik') {
      next.catAwayUntilDay = 0;
      messages.push({
        id: `dc_cat_${next.day}`,
        contactId: 'ibu_kos',
        sender: 'npc',
        text: 'Dek, si Kucing Oren barusan balik main ke teras lagi tuh pake kalung baru!',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Kucing Oren Balik ke Kos',
        'Si kucing kembali ke teras dengan kalung pita baru dan langsung tidur di karpet.',
        'twist'
      );
    } else if (dc.kind === 'temen_bayar_utang' && !neighbors.depan.movedOut) {
      next.money += 115000;
      next.reputationScore = clamp(next.reputationScore + 5, 0, 100);
      next.bankHistory = addBankTx(
        next.bankHistory,
        `Pelunasan Utang ${getContactShortName({ ...next, neighbors }, 'depan')}`,
        115000,
        next.minuteOfDay,
        next.day
      );
      messages.push({
        id: `dc_utang_ok_${next.day}`,
        contactId: 'depan',
        sender: 'npc',
        text: 'Bro/sis! Nih utang kemarin Rp 100.000 aku balikin Rp 115.000 sekalian buat jajan kopi. Makasih banget udah percaya!',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.depan = (unreadCounts.depan || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Utang Teman Dibayar Lunas + Bonus',
        'Temen Kamar 03 menepati janji dan mengembalikan Rp 115.000.',
        'tantangan'
      );
    } else if (dc.kind === 'temen_kabur' && !neighbors.depan.movedOut) {
      next.overthinking = clamp(next.overthinking + 10, 0, 100);
      messages.push({
        id: `dc_utang_ghost_${next.day}`,
        contactId: 'depan',
        sender: 'npc',
        text: 'Waduh sorry banget bro/sis, uang proyekku ternyata ketahan klien... belum bisa balikin Rp 100rb minggu ini nih 🙏',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.depan = (unreadCounts.depan || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Utang Rp 100.000 Belum Balik',
        'Temen Kamar 03 ngaku proyeknya ketahan dan belum bisa bayar utang.',
        'tantangan'
      );
    } else if (dc.kind === 'sakit_gabisa_kerja') {
      next.cannotWorkOnDay = next.day;
      next.energy = clamp(next.energy - 18, 10, 100);
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Drop Sakit Seharian',
        'Karena semalam maksain tidur tanpa makan/obat, hari ini badan meriang dan tidak sanggup kerja.',
        'tantangan'
      );
    } else if (dc.kind === 'adit_balikin_50k' && !neighbors.sebelah.movedOut) {
      next.money += 60000;
      next.bankHistory = addBankTx(
        next.bankHistory,
        'Adit Bayar Utang + Bonus',
        60000,
        next.minuteOfDay,
        next.day
      );
      messages.push({
        id: `dc_adit50_${next.day}`,
        contactId: 'sebelah',
        sender: 'npc',
        text: 'Bro! Nih utang kemarin Rp 50.000 gue balikin + bonus Rp 10.000 ya. Makasih banyak udah bantuin!',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Adit Balikin Rp 60.000',
        'Adit menepati janji dan mengembalikan pinjaman Rp 50.000 plus bonus Rp 10.000.',
        'tantangan'
      );
    } else if (dc.kind === 'adit_traktir_nasgor' && !neighbors.sebelah.movedOut) {
      next.fridgeFoodCount += 1;
      next.energy = clamp(next.energy + 18, 0, 100);
      messages.push({
        id: `dc_aditnasgor_${next.day}`,
        contactId: 'sebelah',
        sender: 'npc',
        text: 'Pagi bro! Sesuai janji kemarin, nih gue traktir Nasi Goreng spesial udah gue taruh di kulkas/meja ya!',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        'Ditraktir Nasi Goreng Sama Adit',
        'Gara-gara ngizinin Adit numpang tidur pas kekunci di luar, pagi ini dapet Nasi Goreng gratis.',
        'tantangan'
      );
    } else if (dc.kind === 'adit_balikin_dompet' && !neighbors.sebelah.movedOut) {
      if (Math.random() < 0.65) {
        next.money += 30000;
        next.bankHistory = addBankTx(
          next.bankHistory,
          'Adit Ganti Uang Gorengan',
          30000,
          next.minuteOfDay,
          next.day
        );
        messages.push({
          id: `dc_aditdom_${next.day}`,
          contactId: 'sebelah',
          sender: 'npc',
          text: 'Dompet gue udah ketemu! Nih gue transfer Rp 30.000 buat ganti yang kemarin plus uang kopi.',
          timeStr,
          day: next.day,
          read: false,
        });
      } else {
        messages.push({
          id: `dc_aditdom_no_${next.day}`,
          contactId: 'sebelah',
          sender: 'npc',
          text: 'Aduh sorry bro, duit di dompet yang ketemu tinggal dikit banget... besok pas gajian gue ganti ya!',
          timeStr,
          day: next.day,
          read: false,
        });
      }
      unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
    }
  });
  next.delayedConsequences = remainingDelayed;

  // Unlock Barista automatically from Day 5 onwards
  if (next.day >= 5) {
    next.baristaUnlocked = true;
  }

  // Adit scheduled move out (from "Adit Pindah Kos?" random story)
  if (
    next.aditMoveScheduledDay > 0 &&
    next.day >= next.aditMoveScheduledDay &&
    !neighbors.sebelah.movedOut
  ) {
    next.aditMoveScheduledDay = 0;
    neighbors.sebelah = {
      ...neighbors.sebelah,
      movedOut: true,
      hasPendingReply: false,
    };
    delete pendingChoices.sebelah;
    messages.push({
      id: `adit_moved_${next.day}`,
      contactId: 'ibu_kos',
      sender: 'npc',
      text: 'Dek, Adit di Kamar 05 barusan pamit pindah ke kos dekat kantor barunya. Katanya titip salam buat kamu.',
      timeStr,
      day: next.day,
      read: false,
    });
    unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
    mysteryNotes = addDiaryNote(
      mysteryNotes,
      next.day,
      'Adit Resmi Pindah Kos',
      'Sesuai saranmu 3 hari lalu, Adit pindah ke kos yang lebih dekat tempat kerjanya.',
      'twist'
    );
  }

  // Check Tanggal Tua completion if active for 3 days
  if (next.tanggalTuaStartDay > 0 && next.day - next.tanggalTuaStartDay >= 3) {
    next.tanggalTuaStartDay = 0;
    next.reputationScore = clamp(next.reputationScore + 8, 0, 100);
    if (next.activeChallenge?.type === 'tanggal_tua') {
      next.completedChallengeIds = [...next.completedChallengeIds, next.activeChallenge.id];
      next.activeChallenge = null;
    }
    mysteryNotes = addDiaryNote(
      mysteryNotes,
      next.day,
      'Master Hemat: Lolos Tanggal Tua',
      'Berhasil bertahan 3 hari di mode tanggal tua tanpa boros atau berutang.',
      'tantangan'
    );
  }

  // Fallback Plot Twist 1 if player slept past 23:00 on Day 3
  if (next.day >= 4 && !next.triggeredPlotTwists.includes(1)) {
    next.neighbors = neighbors;
    next.messages = messages;
    next.pendingChoices = pendingChoices;
    next.unreadCounts = unreadCounts;
    next.lockNotifs = lockNotifs;
    next.mysteryNotes = mysteryNotes;
    next = triggerPlotTwist1(next);
    // Sync local refs
    Object.assign(neighbors, next.neighbors);
    messages.splice(0, messages.length, ...next.messages);
    Object.assign(pendingChoices, next.pendingChoices);
    Object.assign(unreadCounts, next.unreadCounts);
    lockNotifs.splice(0, lockNotifs.length, ...next.lockNotifs);
    mysteryNotes = [...next.mysteryNotes];
  }

  // 1. Check 2-day ignore rule -> neighbor moves out permanently
  (['sebelah', 'warung', 'depan'] as NeighborId[]).forEach((nid) => {
    const n = { ...neighbors[nid] };
    if (!n.movedOut && n.hasPendingReply && next.day - n.lastNpcMsgDay >= 2) {
      n.movedOut = true;
      n.hasPendingReply = false;
      delete pendingChoices[nid];
      const msg: ChatMessage = {
        id: `move_${nid}_${next.day}`,
        contactId: 'ibu_kos',
        sender: 'npc',
        text: `Dek, info aja ${CONTACT_META[nid].name} barusan pamit pindah mendadak katanya udah gak betah karena gak pernah disapa. Kamarnya sekarang kosong.`,
        timeStr,
        day: next.day,
        read: false,
      };
      messages.push(msg);
      unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
      mysteryNotes = addDiaryNote(
        mysteryNotes,
        next.day,
        `${CONTACT_META[nid].name} Pindah Kos`,
        'Karena pesan dicuekin 2 hari berturut-turut, dia memilih keluar dari Kos Mawar.',
        'tantangan'
      );
      lockNotifs.unshift({
        id: `ln_move_${nid}_${next.day}`,
        app: 'WhatsApp',
        title: 'Ibu Kos',
        body: `${CONTACT_META[nid].name} barusan pindah kos...`,
        timeStr,
        targetTab: 'chat',
        targetContact: 'ibu_kos',
      });
    }
    neighbors[nid] = n;
  });

  // 2. Autonomous Warung 2-day closure if Penjaga Warung sick
  if (next.warungClosedUntilDay > 0 && next.day >= next.warungClosedUntilDay) {
    next.warungClosedUntilDay = 0;
    if (!neighbors.warung.movedOut) {
      messages.push({
        id: `w_open_${next.day}`,
        contactId: 'warung',
        sender: 'npc',
        text: 'Warung udah buka lagi ya! Kemarin sempet meriang dua hari, maafin bikin nyari makan susah.',
        timeStr,
        day: next.day,
        read: false,
      });
      unreadCounts.warung = (unreadCounts.warung || 0) + 1;
    }
  } else if (
    next.warungClosedUntilDay === 0 &&
    next.day >= 6 &&
    !neighbors.warung.movedOut &&
    (next.day === 6 || Math.random() < 0.08)
  ) {
    next.warungClosedUntilDay = next.day + 2;
    messages.push({
      id: `w_sick_${next.day}`,
      contactId: 'warung',
      sender: 'npc',
      text: 'Maaf ya semuanya, warung tutup 2 hari dulu soalnya aku lagi meriang demam tinggi.',
      timeStr,
      day: next.day,
      read: false,
    });
    unreadCounts.warung = (unreadCounts.warung || 0) + 1;
    mysteryNotes = addDiaryNote(
      mysteryNotes,
      next.day,
      'Warung Depan Tutup 2 Hari',
      'Penjaga warung sakit demam, harus andalkan stok kulkas atau mie instan.',
      'tantangan'
    );
    lockNotifs.unshift({
      id: `ln_wsick_${next.day}`,
      app: 'Info Kos',
      title: 'Warung Depan Tutup 2 Hari',
      body: 'Penjaga warung lagi sakit. Siapin stok makanan di kulkas!',
      timeStr,
      targetTab: 'kosan',
    });
  }

  // 3. Plot Twist 2 (Day 5): Cat Owner Arrives
  if (next.day === 5 && !next.triggeredPlotTwists.includes(2)) {
    next.triggeredPlotTwists = [...next.triggeredPlotTwists, 2];
    messages.push({
      id: 'twist2_d5',
      contactId: 'ibu_kos',
      sender: 'npc',
      text: 'Dek, pemilik asli si Kucing Oren barusan datang ke teras mau bawa pulang kucingnya sebentar. Menurut kamu gimana?',
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.ibu_kos = [
      {
        id: 'tw2_a',
        text: 'Boleh dibawa pulang dulu, titip salam buat si Oren',
        replyFromNpc: 'Pemiliknya seneng banget dengernya. Katanya 2 hari lagi bakal diajak main ke kos lagi.',
        reputationDelta: 8,
        challengeOutcomeTag: 'twist2_boleh',
        toast: 'Kucing Kos pamit sebentar bersama pemiliknya.',
      },
      {
        id: 'tw2_b',
        text: 'Jangan dong Bu, si Oren udah betah di kos...',
        replyFromNpc: 'Wah untung pemiliknya berbaik hati ngizinin si Oren tetep tinggal di teras kos buat nemenin kamu.',
        reputationDelta: -4,
        overthinkDelta: -5,
        challengeOutcomeTag: 'twist2_jangan',
      },
      {
        id: 'tw2_c',
        text: 'Boleh sih, tapi sering-sering main lagi ke sini ya',
        replyFromNpc: 'Siap! Besok lusa katanya langsung dianter main lagi ke teras kamar kamu.',
        reputationDelta: 10,
        challengeOutcomeTag: 'twist2_sering',
      },
    ];
    unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
    lockNotifs.unshift({
      id: 'ln_tw2',
      app: 'WhatsApp',
      title: 'Ibu Kos',
      body: 'Pemilik asli si Kucing Oren datang ke teras...',
      timeStr,
      targetTab: 'chat',
      targetContact: 'ibu_kos',
    });
  }

  // 4. Plot Twist 3 (Day 7): Neighbor Stay or Leave based on Player Reputation & Kindness
  if (next.day === 7 && !next.triggeredPlotTwists.includes(3)) {
    next.triggeredPlotTwists = [...next.triggeredPlotTwists, 3];
    const seb = { ...neighbors.sebelah };
    const isKind = next.reputationScore >= 58 || seb.closeness >= 40;
    if (!seb.movedOut) {
      if (isKind) {
        seb.closeness = clamp(seb.closeness + 15, 0, 100);
        next.reputationScore = clamp(next.reputationScore + 5, 0, 100);
        messages.push({
          id: 'twist3_stay',
          contactId: 'sebelah',
          sender: 'npc',
          text: `Jujur minggu ini aku sempet berencana pindah ke luar kota... tapi karena ada kamu di kos ini yang selalu baik dan perhatian, aku mutusin bertahan di Kos Mawar.`,
          timeStr,
          day: next.day,
          read: false,
        });
        unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
        mysteryNotes = addDiaryNote(
          mysteryNotes,
          next.day,
          `${getContactShortName({ ...next, neighbors }, 'sebelah')} Batal Pindah`,
          'Karena sikap baikmu di kosan, penghuni Kamar 05 mengurungkan niat pindah ke luar kota.',
          'twist'
        );
      } else {
        seb.movedOut = true;
        seb.hasPendingReply = false;
        delete pendingChoices.sebelah;
        messages.push({
          id: 'twist3_leave',
          contactId: 'ibu_kos',
          sender: 'npc',
          text: `Dek, ${getContactShortName({ ...next, neighbors }, 'sebelah')} di Kamar 05 barusan pamit pindah ke luar kota katanya gak betah ngerasa sendirian di kos.`,
          timeStr,
          day: next.day,
          read: false,
        });
        unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
        mysteryNotes = addDiaryNote(
          mysteryNotes,
          next.day,
          'Kamar 05 Pindah ke Luar Kota',
          'Sikap yang terlalu cuek membuat penghuni Kamar 05 memilih pindah kota.',
          'twist'
        );
      }
      neighbors.sebelah = seb;
    }
  }

  // 5. Plot Twist 4 (Day 10): Ibu Kos Secret
  if (next.day === 10 && !next.triggeredPlotTwists.includes(4)) {
    next.triggeredPlotTwists = [...next.triggeredPlotTwists, 4];
    messages.push({
      id: 'twist4_d10',
      contactId: 'ibu_kos',
      sender: 'npc',
      text: 'Dek, jujur ibu sebenernya udah tau soal kamu suka keluar jam 2 pagi dan makanan misterius di depan pintu. Kamar 05 itu dulu kamar anak ibu... makanya ibu seneng liat kalian saling jagain.',
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.ibu_kos = [
      {
        id: 'tw4_a',
        text: 'Terharu banget Bu... makasih ya udah anggap kami kayak keluarga',
        replyFromNpc: 'Sama-sama nak, jangan ngerasa sendirian lagi di kota ini ya.',
        reputationDelta: 8,
        overthinkDelta: -12,
        challengeOutcomeTag: 'twist4_warm',
      },
      {
        id: 'tw4_b',
        text: 'Oh ternyata Ibu udah tau semua... aman Bu kita saling jaga kok',
        replyFromNpc: 'Bagus nak, ibu doain perantauan kalian dilancarkan rezekinya.',
        reputationDelta: 5,
        overthinkDelta: -6,
        challengeOutcomeTag: 'twist4_cool',
      },
    ];
    unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
    mysteryNotes = addDiaryNote(
      mysteryNotes,
      next.day,
      'Rahasia Ibu Kos & Kamar 05',
      'Ibu Kos tahu semua soal kejadian jam 2 pagi. Kamar 05 dulunya adalah kamar anaknya.',
      'twist'
    );
  }

  // 6. Plot Twist 5 (Day 12): Major Career Twist (Warung Takeover vs Agency 5jt/bln)
  if (next.day === 12 && !next.triggeredPlotTwists.includes(5)) {
    next.triggeredPlotTwists = [...next.triggeredPlotTwists, 5];
    messages.push({
      id: 'twist5_d12',
      contactId: 'bos',
      sender: 'npc',
      text: `${next.playerName}, kamu udah cukup lama kerja bagus. Kebetulan ada dua jalan besar: mau masuk kontrak tetap Agency gaji Rp 5.000.000/bulan, atau aku denger Tante Warung nawarin kamu ambil alih warungnya?`,
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.bos = [
      {
        id: 'tw5_agency',
        text: 'Terima tawaran tetap Agency (Rp 5.000.000/bln)!',
        replyFromNpc: 'Mantap! Mulai hari ini statusmu Staf Tetap Agency. Cek tab Kerja buat shift harian berbayar tinggi!',
        reputationDelta: 8,
        overthinkDelta: -10,
        challengeOutcomeTag: 'twist5_agency',
        toast: 'Karir naik level: Staf Tetap Agency!',
      },
      {
        id: 'tw5_warung',
        text: 'Ambil alih kelola Warung Depan Tante aja!',
        replyFromNpc: 'Pilihan mantap jadi bos usaha sendiri! Cek tab Kerja sekarang buat kelola warung milikmu!',
        reputationDelta: 10,
        overthinkDelta: -8,
        challengeOutcomeTag: 'twist5_warung',
        toast: 'Karir naik level: Pemilik Warung 24 Jam!',
      },
      {
        id: 'tw5_free',
        text: 'Tolak dulu, masih lebih bebas kerja serabutan',
        replyFromNpc: 'Oke santai, pintu agency selalu kebuka kalau suatu saat berubah pikiran.',
        reputationDelta: 4,
        challengeOutcomeTag: 'twist5_serabutan',
      },
    ];
    unreadCounts.bos = (unreadCounts.bos || 0) + 1;
    lockNotifs.unshift({
      id: 'ln_tw5',
      app: 'WhatsApp',
      title: 'Bos Freelance',
      body: 'Tawaran karir besar: Staf Tetap Rp 5jt/bln atau Pemilik Warung!',
      timeStr,
      targetTab: 'chat',
      targetContact: 'bos',
    });
  }

  // 7. Daily Natural Life Challenges (not on twist days 5, 7, 10, 12 to avoid crowding)
  if (next.day === 4 && !next.pendingChoices.sebelah && !neighbors.sebelah.movedOut) {
    // Sakit Sendirian / Pinjam Charger
    messages.push({
      id: `ch_sakit_${next.day}`,
      contactId: 'sebelah',
      sender: 'npc',
      text: 'Eh muka kamu kayak pucet banget tadi papasan di teras. Lagi demam sendirian di kamar ya?',
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.sebelah = [
      {
        id: 'sakit_a',
        text: 'Iya nih badan meriang banget, boleh titip bubur gak?',
        replyFromNpc: 'Bentar aku beliin bubur hangat sama air jahe, istirahat dulu aja ya!',
        moneyDelta: -15000,
        energyDelta: 28,
        overthinkDelta: -10,
        closenessDelta: 14,
        reputationDelta: 6,
        challengeOutcomeTag: 'sakit_dibantu',
      },
      {
        id: 'sakit_b',
        text: 'Enggak kok, paling kecapekan aja. Mau aku tidurin',
        replyFromNpc: 'Jangan dipaksa ya, kalau makin lemes kabarin.',
        energyDelta: -10,
        overthinkDelta: 6,
        challengeOutcomeTag: 'sakit_diemin',
      },
    ];
    unreadCounts.sebelah = (unreadCounts.sebelah || 0) + 1;
  } else if (
    (next.day === 6 || next.day === 13) &&
    next.money >= 120000 &&
    !neighbors.depan.movedOut &&
    !pendingChoices.depan
  ) {
    // Temen Ngajak Utang Rp 100.000
    const friendName = getContactShortName({ ...next, neighbors }, 'depan');
    messages.push({
      id: `ch_utang_${next.day}`,
      contactId: 'depan',
      sender: 'npc',
      text: 'Bro/sis, lagi kepepet banget butuh Rp 100.000 buat benerin motor hari ini. Minggu depan pasti aku balikin!',
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.depan = [
      {
        id: `utang_yes_${next.day}`,
        text: 'Yaudah nih pake dulu Rp 100.000, minggu depan kabarin ya',
        replyFromNpc: 'Gila penyelamat hidup banget! Makasih banyak ya, minggu depan langsung aku transfer balik!',
        moneyDelta: -100000,
        closenessDelta: 15,
        reputationDelta: 12,
        challengeOutcomeTag: 'temen_pinjam_100k',
        toast: `Kamu meminjamkan Rp 100.000 ke ${friendName}.`,
      },
      {
        id: `utang_no_${next.day}`,
        text: 'Maaf banget ya, duitku juga lagi pas banget buat sewa',
        replyFromNpc: 'Oh yaudah gapapa deh, aku coba cari pinjaman ke yang lain dulu.',
        closenessDelta: -6,
        reputationDelta: -6,
        challengeOutcomeTag: 'tolak_bantu',
      },
    ];
    unreadCounts.depan = (unreadCounts.depan || 0) + 1;
  } else if (next.day === 14 && !pendingChoices.ibu_kos) {
    // Ibu Kos Mau Naikin Harga Kos Bulanan
    messages.push({
      id: 'ch_naik_sewa',
      contactId: 'ibu_kos',
      sender: 'npc',
      text: 'Dek, bulan depan listrik sama air naik lumayan. Mulai tagihan bulan depan sewa kos naik jadi Rp 650.000/bln ya?',
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices.ibu_kos = [
      {
        id: 'sewa_nego',
        text: 'Bu, boleh nego Rp 550.000/bln aja? Janji bantu jaga kos tetep rapi',
        replyFromNpc: 'Hmm yaudah deh khusus kamu Rp 550.000/bln ya karena anaknya baik dan rajin.',
        reputationDelta: 4,
        challengeOutcomeTag: 'nego_sewa_550',
        toast: 'Berhasil nego sewa bulanan jadi Rp 550.000/bln!',
      },
      {
        id: 'sewa_ok',
        text: 'Baik Bu, Rp 650.000/bln siap dimengerti',
        replyFromNpc: 'Makasih pengertiannya ya nak, kamar kamu tetep ibu prioritaskan perawatannya.',
        reputationDelta: 8,
        challengeOutcomeTag: 'terima_sewa_650',
      },
      {
        id: 'sewa_pindah',
        text: 'Waduh lumayan berat Bu, aku pertimbangin dulu ya',
        replyFromNpc: 'Yaudah bulan ini tetep harga lama dulu sambil kamu kejar penghasilan ya.',
        reputationDelta: -5,
        overthinkDelta: 5,
      },
    ];
    unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
  }

  // Tanggal Tua trigger when balance drops low (<= 25000) and not currently active
  if (
    next.money <= 25000 &&
    next.tanggalTuaStartDay === 0 &&
    next.day >= 3 &&
    !next.activeChallenge
  ) {
    next.tanggalTuaStartDay = next.day;
    next.activeChallenge = {
      id: `tt_${next.day}`,
      type: 'tanggal_tua',
      title: 'Bertahan Tanggal Tua',
      deadlineText: '3 hari lagi gajian',
      deadlineDay: next.day + 3,
      deadlineMinute: 18 * 60,
      resolved: false,
      contactId: 'depan',
    };
    mysteryNotes = addDiaryNote(
      mysteryNotes,
      next.day,
      'Masuk Mode Tanggal Tua',
      `Saldo tinggal ${formatRupiah(next.money)}. Harus hemat makan mie instan & kejar kerjaan selama 3 hari!`,
      'tantangan'
    );
  }

  // 8. Autonomous Temen Kamar 03 mood (mendadak kaya / galau)
  if (!neighbors.depan.movedOut && next.day >= 3 && !pendingChoices.depan) {
    const roll = Math.random();
    if (roll < 0.2) {
      next.kamar03Mood = 'mendadak_kaya';
      messages.push({
        id: `d_rich_${next.day}`,
        contactId: 'depan',
        sender: 'npc',
        text: 'Woy gila proyek desainku barusan cair gede banget! Hari ini aku mendadak kaya raya!!',
        timeStr,
        day: next.day,
        read: false,
      });
      pendingChoices.depan = [
        {
          id: `kaya_${next.day}`,
          text: 'Wah gokil! Traktir kopi lah minimal haha',
          replyFromNpc: 'Gampang! Nih aku kirim Rp 25.000 buat jajan kamu hari ini, jangan lupa bahagia!',
          moneyDelta: 25000,
          closenessDelta: 10,
          reputationDelta: 2,
          toast: 'Temen Kamar 03 nraktir kamu Rp 25.000!',
        },
        {
          id: `kaya2_${next.day}`,
          text: 'Alhamdulillah ikut seneng dengernya!',
          replyFromNpc: 'Makasih doanya! Tetep semangat ya kita berjuang bareng di kos ini.',
          closenessDelta: 12,
          reputationDelta: 4,
          overthinkDelta: -5,
        },
        {
          id: `kaya3_${next.day}`,
          text: 'Ajarin cara dapet proyek kayak gitu dong',
          replyFromNpc: 'Nanti malem aku share kontaknya di teras ya!',
          closenessDelta: 8,
        },
      ];
      neighbors.depan = {
        ...neighbors.depan,
        hasPendingReply: true,
        lastNpcMsgDay: next.day,
      };
      unreadCounts.depan = (unreadCounts.depan || 0) + 1;
    } else if (roll > 0.8) {
      next.kamar03Mood = 'galau';
    } else {
      next.kamar03Mood = 'biasa';
    }
  }

  // 9. Day 4 silent mystery: sticky note on fridge
  if (next.day === 4 && !next.discoveredMysteries.includes(4)) {
    next.fridgeHasSecretNote = true;
  }

  // 10. Monthly rent every 30 days (day % 30 === 0)
  const monthNow = getMonthNumber(next.day);
  if (next.day > 1 && next.day % 30 === 0 && next.rentPaidMonth < monthNow) {
    const housing = getHousing(next.housingLevel);
    const rentDue =
      next.housingLevel === 1 ? next.currentMonthlyRent : housing.monthlyRent;
    const freeBuy = isFreeBuyActive(next);
    next.rentPaidMonth = monthNow;
    if (!freeBuy) {
      next.money -= rentDue;
    }
    next.bankHistory = addBankTx(
      next.bankHistory,
      freeBuy
        ? `Bayar Sewa Bulanan GRATIS (${housing.placeName})`
        : `Bayar Sewa Bulanan (${housing.placeName})`,
      freeBuy ? 0 : -rentDue,
      next.minuteOfDay,
      next.day
    );
    messages.push({
      id: `rent_${next.day}`,
      contactId: 'ibu_kos',
      sender: 'npc',
      text: `Sewa bulan ke-${monthNow} sebesar ${formatRupiah(rentDue)} udah tercatat ya dek. Makasih banyak!`,
      timeStr,
      day: next.day,
      read: false,
    });
    unreadCounts.ibu_kos = (unreadCounts.ibu_kos || 0) + 1;
    lockNotifs.unshift({
      id: `ln_rent_${next.day}`,
      app: 'M-Banking',
      title: 'Pembayaran Sewa Bulanan',
      body: `Keluar ${formatRupiah(freeBuy ? 0 : rentDue)} untuk ${housing.placeName}`,
      timeStr,
      targetTab: 'hp',
      targetHpApp: 'mbanking',
    });
  }

  // 11. Trigger fresh chat script on random available neighbor
  const eligible: ContactId[] = (['sebelah', 'warung', 'depan', 'ibu_kos', 'bos'] as ContactId[]).filter(
    (cid) => {
      if (cid === 'ibu_kos' || cid === 'bos') return !pendingChoices[cid];
      const n = neighbors[cid];
      return !n.movedOut && !pendingChoices[cid];
    }
  );
  if (eligible.length > 0) {
    const chosen = eligible[(next.day + eligible.length) % eligible.length];
    const scripts = CHAT_SCRIPTS[chosen];
    const script = scripts[next.day % scripts.length];
    messages.push({
      id: `daily_${chosen}_${next.day}`,
      contactId: chosen,
      sender: 'npc',
      text: script.message,
      timeStr,
      day: next.day,
      read: false,
    });
    pendingChoices[chosen] = script.choices;
    unreadCounts[chosen] = (unreadCounts[chosen] || 0) + 1;
    if (chosen === 'sebelah' || chosen === 'warung' || chosen === 'depan') {
      neighbors[chosen] = {
        ...neighbors[chosen],
        hasPendingReply: true,
        lastNpcMsgDay: next.day,
      };
    }
    lockNotifs.unshift({
      id: `ln_daily_${chosen}_${next.day}`,
      app: 'WhatsApp',
      title: getContactShortName({ ...next, neighbors }, chosen),
      body: script.message,
      timeStr,
      targetTab: 'chat',
      targetContact: chosen,
    });
  }

  // 12. Daily Kosan challenge progress for multi-day challenges (hemat_3hari & jam2_2hari)
  if (next.kosanChallenge && !next.kosanChallenge.completedReadyToClaim) {
    const kc = { ...next.kosanChallenge };
    if (kc.currentId === 'hemat_3hari' && !kc.hadExpensiveSpendToday) {
      kc.progress = Math.min(3, kc.progress + 1);
      if (kc.progress >= 3) kc.completedReadyToClaim = true;
    } else if (kc.currentId === 'jam2_2hari' && !kc.wentOut2AmToday) {
      kc.progress = Math.min(2, kc.progress + 1);
      if (kc.progress >= 2) kc.completedReadyToClaim = true;
    }
    kc.hadExpensiveSpendToday = false;
    kc.wentOut2AmToday = false;
    kc.lastCheckedDay = next.day;
    next.kosanChallenge = kc;
  }

  // 13. Refresh feed every new day
  next.feedPosts = makeFeedForDay(next.day);
  next.lastFeedDay = next.day;

  // Endless progression: keep continuing beyond Week 12 / Day 84!
  next.endingReached = 'none';
  next.neighbors = neighbors;
  next.messages = messages;
  next.pendingChoices = pendingChoices;
  next.unreadCounts = unreadCounts;
  next.lockNotifs = lockNotifs.slice(0, 5);
  next.mysteryNotes = mysteryNotes;
  return next;
}

export function advanceMinutes(state: GameState, mins: number): GameState {
  if (!state.started) return state;
  let next: GameState = { ...state, endingReached: 'none' };
  const prevMin = next.minuteOfDay;
  const totalMin = prevMin + mins;

  // Sleep deprivation penalty if awake between 23:00 and 06:00
  const prevHour = Math.floor(prevMin / 60);
  if (prevHour >= 23 || prevHour < 6) {
    const blocks = Math.max(1, Math.floor(mins / 10));
    next.energy = clamp(next.energy - blocks * 5, 0, 100);
    next.overthinking = clamp(next.overthinking + blocks * 2, 0, 100);
  }

  // Gentle passive battery drain
  if (mins >= 10) {
    next.battery = clamp(next.battery - Math.floor(mins / 25), 5, 100);
  }

  if (totalMin >= 1440) {
    const daysPassed = Math.floor(totalMin / 1440);
    next.minuteOfDay = totalMin % 1440;
    for (let i = 0; i < daysPassed; i++) {
      next.day += 1;
      next = triggerDailyEventsOnNewDay(next);
    }
  } else {
    next.minuteOfDay = totalMin;
  }

  // Enforce 18:00 Kos Rent Challenge deadline on Day 1 (Owner Faiz is exempt!)
  if (
    !isFreeBuyActive(next) &&
    next.activeChallenge &&
    !next.activeChallenge.resolved &&
    next.activeChallenge.type === 'bayar_kos' &&
    (next.day > next.activeChallenge.deadlineDay ||
      (next.day === next.activeChallenge.deadlineDay &&
        next.minuteOfDay >= next.activeChallenge.deadlineMinute))
  ) {
    next.doorLockedUntilMinute = Math.min(1430, next.minuteOfDay + 60);
    next.reputationScore = clamp(next.reputationScore - 10, 0, 100);
    next.overthinking = clamp(next.overthinking + 15, 0, 100);
    next.activeChallenge = {
      ...next.activeChallenge,
      resolved: true,
      succeeded: false,
    };
    const pendingChoices = { ...next.pendingChoices };
    delete pendingChoices.ibu_kos;
    next.pendingChoices = pendingChoices;
    next.messages = [
      ...next.messages,
      {
        id: `kos_lock_${Date.now()}`,
        contactId: 'ibu_kos',
        sender: 'npc',
        text: `Dek, sudah lewat jam 18:00 dan uang kos belum dibayar! Pintu kamar ibu gembok 1 jam dulu buat peringatan ya.`,
        timeStr: formatTimeStr(next.minuteOfDay),
        day: next.day,
        read: false,
      },
    ];
    next.unreadCounts = {
      ...next.unreadCounts,
      ibu_kos: (next.unreadCounts.ibu_kos || 0) + 1,
    };
    next.mysteryNotes = addDiaryNote(
      next.mysteryNotes,
      next.day,
      'Telat Bayar Kos: Kamar Digembok 1 Jam',
      'Melewati batas jam 18:00 tanpa melunasi uang kos, Ibu Kos mengunci pintu selama 1 jam.',
      'tantangan'
    );
  }

  // Trigger 02:00 AM Neighbor Charger Borrowing Challenge on Day 2 or 8
  const curHour = Math.floor(next.minuteOfDay / 60);
  if (
    (curHour >= 23 || curHour <= 3) &&
    (next.day === 2 || next.day === 8) &&
    !next.neighbors.sebelah.movedOut &&
    !next.pendingChoices.sebelah &&
    !next.completedChallengeIds.includes(`charger_d${next.day}`)
  ) {
    next.completedChallengeIds = [...next.completedChallengeIds, `charger_d${next.day}`];
    next.messages = [
      ...next.messages,
      {
        id: `charger_msg_${next.day}`,
        contactId: 'sebelah',
        sender: 'npc',
        text: 'Sori banget ngechat tengah malem, HP aku mati total nih. Boleh pinjam charger kamu sebentar?',
        timeStr: formatTimeStr(next.minuteOfDay),
        day: next.day,
        read: false,
      },
    ];
    next.pendingChoices = {
      ...next.pendingChoices,
      sebelah: [
        {
          id: `ch_pinjam_${next.day}`,
          text: 'Boleh banget, bentar aku taruh di depan pintu ya',
          replyFromNpc: 'Wah makasih banyak ya! Besok pagi aku balikin sekalian bawain sarapan buat kamu.',
          closenessDelta: 14,
          reputationDelta: 10,
          challengeOutcomeTag: 'pinjam_charger_ok',
        },
        {
          id: `ch_tidur_${next.day}`,
          text: 'Pura-pura udah tidur (cuekin)',
          replyFromNpc: 'Oh kayaknya udah tidur... maaf ganggu.',
          closenessDelta: -8,
          reputationDelta: -7,
          challengeOutcomeTag: 'tolak_bantu',
        },
      ],
    };
    next.unreadCounts = {
      ...next.unreadCounts,
      sebelah: (next.unreadCounts.sebelah || 0) + 1,
    };
  }

  // Trigger Plot Twist 1 at Day 3 23:00
  if (next.day === 3 && next.minuteOfDay >= 23 * 60 && !next.triggeredPlotTwists.includes(1)) {
    next = triggerPlotTwist1(next);
  }

  next.lastTickAt = Date.now();
  return next;
}

export function processOfflineProgress(state: GameState): {
  state: GameState;
  offlineText: string | null;
} {
  const now = Date.now();
  const elapsedMs = Math.max(0, now - (state.lastTickAt || now));
  const elapsedRealMins = elapsedMs / 60000;
  const gameMins = Math.min(720, Math.floor(elapsedRealMins * 10));
  if (gameMins < 5) {
    return { state: { ...state, lastTickAt: now }, offlineText: null };
  }
  const updated = advanceMinutes(state, gameMins);
  const h = Math.floor(gameMins / 60);
  const m = gameMins % 60;
  const label = h > 0 ? `${h} jam ${m} menit` : `${m} menit`;
  return {
    state: updated,
    offlineText: `Selama kamu tutup tab, waktu di kos berjalan ${label}.`,
  };
}

export function applyChoiceOutcome(
  state: GameState,
  contactId: ContactId,
  choice: ChatChoice
): {
  state: GameState;
  unlockedNameOf?: string;
  startedDatingOf?: string;
  errorToast?: string;
} {
  const freeBuy = isFreeBuyActive(state);
  // Guard Kos Rent payment if player doesn't have Rp 500.000 yet (unless freeBuy ON)
  if (!freeBuy && choice.challengeOutcomeTag === 'pay_kos_500k' && state.money < 500000) {
    return {
      state,
      errorToast: `Saldo baru ${formatRupiah(state.money)}. Kejar Rp 500.000 dulu lewat Kerja sebelum jam 18:00!`,
    };
  }

  let next = advanceMinutes(state, 5);
  const timeStr = formatTimeStr(next.minuteOfDay);

  const playerMsg: ChatMessage = {
    id: `pm_${Date.now()}`,
    contactId,
    sender: 'player',
    text: choice.text,
    timeStr,
    day: next.day,
    read: true,
  };
  const npcMsg: ChatMessage = {
    id: `nm_${Date.now() + 1}`,
    contactId,
    sender: 'npc',
    text: choice.replyFromNpc,
    timeStr,
    day: next.day,
    read: true,
  };

  next.messages = [...next.messages, playerMsg, npcMsg];
  const pendingChoices = { ...next.pendingChoices };
  delete pendingChoices[contactId];
  next.pendingChoices = pendingChoices;
  next.unreadCounts = { ...next.unreadCounts, [contactId]: 0 };

  if (choice.moneyDelta) {
    const appliedDelta = freeBuy && choice.moneyDelta < 0 ? 0 : choice.moneyDelta;
    next.money += appliedDelta;
    next.bankHistory = addBankTx(
      next.bankHistory,
      appliedDelta >= 0
        ? `Transfer dari ${getContactShortName(next, contactId)}`
        : `Bayar ke ${getContactShortName(next, contactId)}`,
      appliedDelta,
      next.minuteOfDay,
      next.day
    );
  }
  if (choice.energyDelta) next.energy = clamp(next.energy + choice.energyDelta, 0, 100);
  if (choice.overthinkDelta)
    next.overthinking = clamp(next.overthinking + choice.overthinkDelta, 0, 100);
  if (choice.batteryDelta) next.battery = clamp(next.battery + choice.batteryDelta, 0, 100);
  if (choice.quotaDelta) next.quota = clamp(next.quota + choice.quotaDelta, 0, 100);
  if (choice.reputationDelta) {
    next.reputationScore = clamp(next.reputationScore + choice.reputationDelta, 0, 100);
  }

  // Handle challenge / plot twist outcome tags
  switch (choice.challengeOutcomeTag) {
    case 'pay_kos_500k':
      if (!freeBuy) {
        next.money -= 500000;
      }
      next.rentPaidMonth = Math.max(next.rentPaidMonth || 0, 1);
      next.bankHistory = addBankTx(
        next.bankHistory,
        freeBuy ? 'Bayar Sewa Kos Bulan 1 (GRATIS)' : 'Bayar Sewa Kos Bulan 1',
        freeBuy ? 0 : -500000,
        next.minuteOfDay,
        next.day
      );
      if (next.activeChallenge?.type === 'bayar_kos') {
        next.completedChallengeIds = [...next.completedChallengeIds, next.activeChallenge.id];
        next.activeChallenge = null;
      }
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Sewa Kos Bulan 1 Lunas',
        'Berhasil bayar Rp 500.000 tepat waktu sebelum jam 18:00.',
        'tantangan'
      );
      next = advanceChallengeProgress(next, 'bayar_kos', 500000, true);
      break;
    case 'delay_kos_500k':
      if (next.activeChallenge?.type === 'bayar_kos') {
        next.activeChallenge = {
          ...next.activeChallenge,
          deadlineDay: next.day + 1,
          deadlineText: 'Ditunggu sampai besok jam 18:00',
        };
      }
      break;
    case 'pinjam_charger_ok':
      next.delayedConsequences = [
        ...next.delayedConsequences,
        { id: `dc_${Date.now()}`, triggerDay: next.day + 1, kind: 'sebelah_bawa_makan' },
      ];
      break;
    case 'tolak_bantu':
      next.refusedHelpCount += 1;
      break;
    case 'sakit_diemin':
      next.delayedConsequences = [
        ...next.delayedConsequences,
        { id: `dc_sakit_${Date.now()}`, triggerDay: next.day + 1, kind: 'sakit_gabisa_kerja' },
      ];
      break;
    case 'temen_pinjam_100k':
      next.delayedConsequences = [
        ...next.delayedConsequences,
        {
          id: `dc_utang_${Date.now()}`,
          triggerDay: next.day + 7,
          kind: Math.random() < 0.55 ? 'temen_bayar_utang' : 'temen_kabur',
        },
      ];
      break;
    case 'nego_sewa_550':
      next.currentMonthlyRent = 550000;
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Nego Sewa Kos Berhasil',
        'Berhasil melobi Ibu Kos sehingga sewa bulanan hanya naik menjadi Rp 550.000/bln.',
        'tantangan'
      );
      break;
    case 'terima_sewa_650':
      next.currentMonthlyRent = 650000;
      break;
    case 'twist2_boleh':
      next.catAwayUntilDay = next.day + 2;
      next.delayedConsequences = [
        ...next.delayedConsequences,
        { id: `dc_cat_${Date.now()}`, triggerDay: next.day + 2, kind: 'kucing_pulang_balik' },
      ];
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Pemilik Kucing Oren Datang',
        'Mengizinkan si Oren dibawa pulang pemiliknya selama 2 hari.',
        'twist'
      );
      break;
    case 'twist2_sering':
      next.catAwayUntilDay = next.day + 1;
      next.delayedConsequences = [
        ...next.delayedConsequences,
        { id: `dc_cat_${Date.now()}`, triggerDay: next.day + 1, kind: 'kucing_pulang_balik' },
      ];
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Pemilik Kucing Janji Main Lagi',
        'Kucing Oren izin pulang sehari dan besok bakal main lagi ke teras.',
        'twist'
      );
      break;
    case 'twist2_jangan':
      next.catAwayUntilDay = 0;
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Kucing Oren Tetap di Kos',
        'Pemilik mengizinkan Kucing Oren tetap menemanimu di Kos Mawar.',
        'twist'
      );
      break;
    case 'twist5_agency':
      next.careerPath = 'agency_tetap';
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Jalan Karir Baru: Staf Tetap Agency',
        'Resmi diterima kerja tetap dengan gaji Rp 5.000.000/bulan.',
        'twist'
      );
      break;
    case 'twist5_warung':
      next.careerPath = 'pemilik_warung';
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Jalan Karir Baru: Pemilik Warung 24 Jam',
        'Mengambil alih warung depan dari Tante Warung dan jadi bos usaha sendiri.',
        'twist'
      );
      break;
    case 'twist5_serabutan':
      next.careerPath = 'serabutan';
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Tetap Bebas Kerja Serabutan',
        'Memilih tetap fleksibel mengambil proyek freelance & ojek.',
        'twist'
      );
      break;
  }

  let unlockedNameOf: string | undefined;
  let startedDatingOf: string | undefined;

  if (contactId === 'sebelah' || contactId === 'warung' || contactId === 'depan') {
    const neighbors = { ...next.neighbors };
    const n = { ...neighbors[contactId] };
    n.closeness = clamp(n.closeness + (choice.closenessDelta ?? 8), 0, 100);
    n.interactions += 1;
    n.hasPendingReply = false;
    n.lastPlayerReplyDay = next.day;

    if (!n.nameUnlocked && (n.interactions >= 5 || n.closeness >= 70)) {
      n.nameUnlocked = true;
      unlockedNameOf = n.secretName;
      next.messages = [
        ...next.messages,
        {
          id: `intro_${contactId}_${Date.now()}`,
          contactId,
          sender: 'npc',
          text: `Eh ngomong-ngomong, dari kemarin kita ngobrol terus tapi belum kenalan resmi ya. Nama aku ${n.secretName}. Seneng bisa kenal deket sama kamu, ${next.playerName}!`,
          timeStr,
          day: next.day,
          read: true,
        },
      ];
    }

    if (n.nameUnlocked && n.closeness >= 85 && !next.activePartnerId && !n.movedOut) {
      n.isDating = true;
      next.activePartnerId = contactId;
      startedDatingOf = n.secretName;
      next.messages = [
        ...next.messages,
        {
          id: `confess_${contactId}_${Date.now()}`,
          contactId,
          sender: 'npc',
          text: `${next.playerName}, jujur akhir-akhir ini aku selalu nungguin chat dari kamu. Kita jalanin bareng-bareng yuk dari sekarang?`,
          timeStr,
          day: next.day,
          read: true,
        },
      ];
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        `Jadian dengan ${n.secretName}`,
        `Setelah sering ngobrol di kosan, akhirnya resmi pacaran dengan ${n.secretName}.`,
        'twist'
      );
    }

    neighbors[contactId] = n;
    next.neighbors = neighbors;
  }

  return { state: enforceOwnerMoney(next), unlockedNameOf, startedDatingOf };
}

export function getCriticalAlert(state: GameState): string | null {
  if (state.energy <= 15) {
    return `Energi lo tinggal ${state.energy}%, bentar lagi bisa pingsan. Mending makan atau tidur dulu!`;
  }
  if (state.overthinking >= 80) {
    return `Overthinking lo udah ${state.overthinking}%! Rebahan bentar atau elus kucing teras biar tenang.`;
  }
  if (state.battery <= 12) {
    return `Baterai HP tinggal ${state.battery}%! Colok charger di meja kamar sekarang.`;
  }
  return null;
}

export function discoverMystery(state: GameState, dayTarget: number): GameState {
  if (state.discoveredMysteries.includes(dayTarget)) return state;
  const note = DAILY_MYSTERIES.find((m) => m.day === dayTarget);
  if (!note) return state;
  return {
    ...state,
    discoveredMysteries: [...state.discoveredMysteries, dayTarget],
    mysteryNotes: [note, ...state.mysteryNotes],
    fridgeHasSecretNote: dayTarget === 4 ? false : state.fridgeHasSecretNote,
  };
}

export function buyDecorItem(state: GameState, itemId: string): {
  ok: boolean;
  message: string;
  state: GameState;
} {
  const freeBuy = isFreeBuyActive(state);
  const item = DECOR_ITEMS.find((d) => d.id === itemId);
  if (!item) return { ok: false, message: 'Barang tidak ditemukan.', state };
  if (item.id !== 'kulkas_mini' && state.ownedDecor.includes(item.id)) {
    return { ok: false, message: 'Barang ini udah ada di kamarmu.', state };
  }
  if (!freeBuy && state.money < item.price) {
    return { ok: false, message: 'Saldo M-Banking belum cukup nih.', state };
  }
  let next = { ...state };
  if (!freeBuy) {
    next.money -= item.price;
  }
  next.bankHistory = addBankTx(
    next.bankHistory,
    freeBuy ? `Ambil Gratis Toko Kos: ${item.name}` : `Belanja Toko Kos: ${item.name}`,
    freeBuy ? 0 : -item.price,
    next.minuteOfDay,
    next.day
  );
  next = advanceChallengeProgress(next, 'dekor_2', 1);
  if (item.id === 'kulkas_mini') {
    next.fridgeFoodCount += 4;
    if (!next.ownedDecor.includes('kulkas_mini')) {
      next.ownedDecor = [...next.ownedDecor, item.id];
    }
    return {
      ok: true,
      message: 'Stok makanan kulkas bertambah 4 porsi!',
      state: enforceOwnerMoney(next),
    };
  }
  next.ownedDecor = [...next.ownedDecor, item.id];
  next.overthinking = clamp(next.overthinking - 6, 0, 100);
  return {
    ok: true,
    message: `${item.name} langsung terpasang di kamarmu!`,
    state: enforceOwnerMoney(next),
  };
}

// --- PUTRI KOS STORY & KOSAN POPUP CHALLENGES ---

export function getNextEligibleStory(state: GameState): StoryChapter | null {
  const currentHour = Math.floor(state.minuteOfDay / 60);
  for (const ch of STORY_CHAPTERS) {
    if (state.completedStoryIds.includes(ch.id)) continue;
    const minH = ch.minHour ?? 6;
    if (state.day > ch.minDay || (state.day === ch.minDay && currentHour >= minH)) {
      return ch;
    }
  }
  return null;
}

export function applyStoryChoice(
  state: GameState,
  chapter: StoryChapter,
  choice: StoryChoice
): GameState {
  let next: GameState = {
    ...state,
    completedStoryIds: [...state.completedStoryIds, chapter.id],
  };

  if (choice.moneyDelta) {
    const freeBuy = isFreeBuyActive(next);
    const appliedDelta = freeBuy && choice.moneyDelta < 0 ? 0 : choice.moneyDelta;
    next.money += appliedDelta;
    if (appliedDelta !== 0) {
      next.bankHistory = addBankTx(
        next.bankHistory,
        appliedDelta >= 0
          ? `Rezeki Cerita: ${chapter.speakerName}`
          : `Pengeluaran: ${chapter.speakerName}`,
        appliedDelta,
        next.minuteOfDay,
        next.day
      );
    }
  }
  if (choice.reputationDelta) {
    next.reputationScore = clamp(next.reputationScore + choice.reputationDelta, 0, 100);
  }
  if (choice.energyDelta) {
    next.energy = clamp(next.energy + choice.energyDelta, 0, 100);
  }
  if (choice.overthinkDelta) {
    next.overthinking = clamp(next.overthinking + choice.overthinkDelta, 0, 100);
  }
  if (choice.fridgeFoodDelta) {
    next.fridgeFoodCount += choice.fridgeFoodDelta;
  }
  if (choice.setPathMood === 'baik') {
    next.storyMoodScore += 1;
  } else if (choice.setPathMood === 'cuek') {
    next.storyMoodScore -= 1;
  }
  if (choice.setBroke2AmRule) {
    next.broke2AmRule = true;
  }
  if (choice.unlockMysteryDay) {
    next = discoverMystery(next, choice.unlockMysteryDay);
  }

  const neighbors = { ...next.neighbors };
  if (
    choice.closenessSebelahDelta ||
    choice.unlockSebelahName ||
    choice.moveOutSebelah
  ) {
    const seb = { ...neighbors.sebelah };
    if (choice.closenessSebelahDelta) {
      seb.closeness = clamp(seb.closeness + choice.closenessSebelahDelta, 0, 100);
    }
    if (choice.unlockSebelahName) {
      seb.nameUnlocked = true;
    }
    if (choice.moveOutSebelah && next.storyMoodScore <= -2) {
      seb.movedOut = true;
    }
    neighbors.sebelah = seb;
  }

  if (choice.closenessWarungDelta) {
    const w = { ...neighbors.warung };
    w.closeness = clamp(w.closeness + choice.closenessWarungDelta, 0, 100);
    neighbors.warung = w;
  }
  next.neighbors = neighbors;

  next.mysteryNotes = addDiaryNote(
    next.mysteryNotes,
    next.day,
    `${chapter.speakerName} (Cerita #${chapter.order})`,
    choice.outcomeReply,
    'twist'
  );

  return next;
}

export function getChallengeDef(id: KosanChallengeKind): KosanChallengeDef {
  return KOSAN_CHALLENGES.find((c) => c.id === id) || KOSAN_CHALLENGES[0];
}

export function advanceChallengeProgress(
  state: GameState,
  kind: KosanChallengeKind,
  amount: number,
  isAbsolute = false
): GameState {
  const kc = state.kosanChallenge;
  if (!kc || kc.currentId !== kind || kc.completedReadyToClaim) return state;
  const def = getChallengeDef(kind);
  const rawProgress = isAbsolute ? amount : kc.progress + amount;
  const nextProgress = Math.min(def.target, Math.max(0, rawProgress));
  return {
    ...state,
    kosanChallenge: {
      ...kc,
      progress: nextProgress,
      completedReadyToClaim: nextProgress >= def.target,
    },
  };
}

export function claimChallengeReward(state: GameState): GameState {
  const kc = state.kosanChallenge;
  const def = getChallengeDef(kc.currentId);
  let next = { ...state };
  const timeStr = formatTimeStr(next.minuteOfDay);

  next.money += def.rewardMoney;
  next.reputationScore = clamp(next.reputationScore + 10, 0, 100);
  if (def.id === 'ojol_food_2' || def.id === 'barista_kasir_2') {
    next.energy = clamp(next.energy + 15, 0, 100);
  } else if (def.id === 'dekor_2' || def.id === 'elus_kucing_3') {
    next.overthinking = clamp(next.overthinking - 15, 0, 100);
  } else if (def.id === 'kulkas_2') {
    next.energy = clamp(next.energy + 20, 0, 100);
  }

  next.bankHistory = addBankTx(
    next.bankHistory,
    `Hadiah Tantangan: ${def.title}`,
    def.rewardMoney,
    next.minuteOfDay,
    next.day
  );

  next.completedChallengeHistory = [
    {
      id: def.id,
      day: next.day,
      title: def.title,
      rewardMoney: def.rewardMoney,
    },
    ...next.completedChallengeHistory,
  ];

  // Follow-up chat from NPC connected to this challenge
  next.messages = [
    ...next.messages,
    {
      id: `ch_done_${def.id}_${Date.now()}`,
      contactId: def.followUpContact,
      sender: 'npc',
      text: def.followUpMessage,
      timeStr,
      day: next.day,
      read: false,
    },
  ];
  next.unreadCounts = {
    ...next.unreadCounts,
    [def.followUpContact]: (next.unreadCounts[def.followUpContact] || 0) + 1,
  };

  next.mysteryNotes = addDiaryNote(
    next.mysteryNotes,
    next.day,
    `Tantangan Selesai: ${def.title}`,
    `Berhasil menyelesaikan tantangan dan mendapatkan ${def.rewardSummary}.`,
    'tantangan'
  );

  // Move to next challenge in list
  const curIdx = KOSAN_CHALLENGES.findIndex((c) => c.id === kc.currentId);
  const nextDef = KOSAN_CHALLENGES[(curIdx + 1) % KOSAN_CHALLENGES.length];
  next.kosanChallenge = {
    currentId: nextDef.id,
    accepted: false,
    progress: 0,
    completedReadyToClaim: false,
    snoozedUntilTotalMin: 0,
    lastCheckedDay: next.day,
    hadExpensiveSpendToday: false,
    wentOut2AmToday: false,
  };

  return enforceOwnerMoney(next);
}

// --- ROTATING NEIGHBOR RANDOM STORIES (6 Cast Characters, Never Repeated Back-to-Back) ---

export function scheduleNextAditStoryTimestamp(): number {
  // 22 to 36 seconds for lively yet comfortable notification pacing
  return Date.now() + 22000 + Math.floor(Math.random() * 14000);
}

export function pickRandomAditStory(
  state: GameState,
  excludeIds: string[] = []
): AditRandomStory | null {
  const aditMovedOut = Boolean(state.neighbors.sebelah?.movedOut);
  const filtered = ADIT_RANDOM_STORIES.filter((s) => {
    if (aditMovedOut && s.characterId === 'adit') return false;
    if (excludeIds.includes(s.id)) return false;
    if (state.lastRandomCharacterId && s.characterId === state.lastRandomCharacterId) {
      return false;
    }
    if (state.lastAditStoryId && s.id === state.lastAditStoryId) return false;
    return true;
  });
  const fallbackPool = ADIT_RANDOM_STORIES.filter((s) => {
    if (aditMovedOut && s.characterId === 'adit') return false;
    if (excludeIds.includes(s.id)) return false;
    return !state.lastRandomCharacterId || s.characterId !== state.lastRandomCharacterId;
  });
  const anyNonExcluded = ADIT_RANDOM_STORIES.filter(
    (s) => !(aditMovedOut && s.characterId === 'adit') && !excludeIds.includes(s.id)
  );
  const candidates =
    filtered.length > 0
      ? filtered
      : fallbackPool.length > 0
        ? fallbackPool
        : anyNonExcluded.length > 0
          ? anyNonExcluded
          : ADIT_RANDOM_STORIES;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function applyAditRandomChoice(
  state: GameState,
  story: AditRandomStory,
  choice: AditRandomChoice
): { ok: boolean; error?: string; state: GameState } {
  const freeBuy = isFreeBuyActive(state);
  if (
    !freeBuy &&
    choice.moneyDelta &&
    choice.moneyDelta < 0 &&
    state.money < Math.abs(choice.moneyDelta)
  ) {
    return {
      ok: false,
      error: `Saldo belum cukup ${formatRupiah(Math.abs(choice.moneyDelta))}! Pilih opsi lain atau kerja dulu.`,
      state,
    };
  }

  const prevCloseness = state.characterCloseness || {
    adit: 0,
    saka: 0,
    dito: 0,
    naya: 0,
    rara: 0,
    kirana: 0,
  };

  let next: GameState = {
    ...state,
    lastAditStoryId: story.id,
    lastRandomCharacterId: story.characterId,
    nextAditStoryAt: scheduleNextAditStoryTimestamp(),
    characterCloseness: { ...prevCloseness },
  };

  if (choice.moneyDelta) {
    const delta = freeBuy && choice.moneyDelta < 0 ? 0 : choice.moneyDelta;
    next.money += delta;
    if (delta !== 0) {
      next.bankHistory = addBankTx(
        next.bankHistory,
        delta > 0
          ? `Hadiah ${story.characterName}: ${story.title}`
          : `Patungan ${story.characterName}`,
        delta,
        next.minuteOfDay,
        next.day
      );
    }
  }
  if (choice.energyDelta) next.energy = clamp(next.energy + choice.energyDelta, 0, 100);
  if (choice.batteryDelta) next.battery = clamp(next.battery + choice.batteryDelta, 0, 100);
  if (choice.quotaDelta) next.quota = clamp(next.quota + choice.quotaDelta, 0, 100);
  if (choice.overthinkDelta) next.overthinking = clamp(next.overthinking + choice.overthinkDelta, 0, 100);
  if (choice.reputationDelta) next.reputationScore = clamp(next.reputationScore + choice.reputationDelta, 0, 100);
  if (choice.fridgeFoodDelta) next.fridgeFoodCount += choice.fridgeFoodDelta;
  if (choice.followerDelta) next.sosmedFollowers = (next.sosmedFollowers || 120) + choice.followerDelta;
  if (choice.unlockBarista) next.baristaUnlocked = true;
  if (choice.unlockMysteryDay) next = discoverMystery(next, choice.unlockMysteryDay);

  if (choice.closenessDelta) {
    const charKey: CastCharacterId = story.characterId;
    next.characterCloseness = {
      ...next.characterCloseness,
      [charKey]: clamp((next.characterCloseness[charKey] ?? 0) + choice.closenessDelta, 0, 100),
    };
    if (charKey === 'adit' && next.neighbors.sebelah) {
      const seb = { ...next.neighbors.sebelah };
      seb.closeness = clamp(seb.closeness + choice.closenessDelta, 0, 100);
      seb.interactions += 1;
      next.neighbors = { ...next.neighbors, sebelah: seb };
    } else if (charKey === 'dito' && next.neighbors.depan) {
      const dep = { ...next.neighbors.depan };
      dep.closeness = clamp(dep.closeness + choice.closenessDelta, 0, 100);
      dep.interactions += 1;
      next.neighbors = { ...next.neighbors, depan: dep };
    }
  }

  if (choice.scheduleDelayed) {
    next.delayedConsequences = [
      ...next.delayedConsequences,
      {
        id: `cast_dc_${Date.now()}`,
        triggerDay: next.day + choice.scheduleDelayed.delayDays,
        kind: choice.scheduleDelayed.kind,
      },
    ];
  }

  if (choice.scheduleAditMoveDays && story.characterId === 'adit') {
    next.aditMoveScheduledDay = next.day + choice.scheduleAditMoveDays;
  }

  if (choice.addSosmedPhotoPost) {
    const postAuthorId =
      story.characterId === 'adit'
        ? 'sebelah'
        : story.characterId === 'dito'
          ? 'depan'
          : 'komunitas';
    const newPost: FeedPost = {
      id: `cast_tag_${Date.now()}`,
      authorId: postAuthorId,
      fallbackLabel: `${story.characterEmoji} ${story.characterName} (${story.characterRoom})`,
      timeAgo: 'Baru saja',
      content: `Nongkrong sore di teras Kos Mawar bareng @${next.playerName}! Seru banget ngobrol santai sore ini 📸✨`,
      tag: '#KosMawarVibes',
      likes: 24,
      liked: false,
      comments: [{ author: next.playerName, text: `Keren banget hasilnya ${story.characterName}!` }],
    };
    next.feedPosts = [newPost, ...next.feedPosts];
  }

  next.mysteryNotes = addDiaryNote(
    next.mysteryNotes,
    next.day,
    `${story.characterName}: ${story.title}`,
    `${choice.outcomeReply} (${choice.rewardLabel})`,
    'tantangan'
  );

  return { ok: true, state: enforceOwnerMoney(next) };
}

// --- 5-STAGE SECRET ADMIRER ("PENGAGUM RAHASIA" - STRICTLY OPPOSITE GENDER) ---

export function getNextSecretAdmirerChapter(state: GameState): SecretAdmirerChapter | null {
  if (state.gender !== 'cewek' && state.gender !== 'cowok') return null;
  const sa = state.secretAdmirer;
  const currentStage = sa?.stage ?? 0;
  if (currentStage >= 5) return null;

  const nextStage = currentStage + 1;
  const chapter = SECRET_ADMIRER_CHAPTERS.find((c) => c.stage === nextStage);
  if (!chapter) return null;

  if (state.day < chapter.minDay) return null;
  if (sa && sa.lastTriggeredDay > 0 && state.day - sa.lastTriggeredDay < 2) {
    return null;
  }
  return chapter;
}

export function applySecretAdmirerChoice(
  state: GameState,
  chapter: SecretAdmirerChapter,
  choice: SecretAdmirerChoice
): GameState {
  const admirerCharId = state.gender === 'cewek' ? 'saka' : 'naya';
  const admirerGender: Gender = state.gender === 'cewek' ? 'cowok' : 'cewek';
  const admirerMeta = CAST_NEIGHBORS[admirerCharId];

  const prevCloseness = state.characterCloseness || {
    adit: 0,
    saka: 0,
    dito: 0,
    naya: 0,
    rara: 0,
    kirana: 0,
  };

  let next: GameState = {
    ...state,
    characterCloseness: { ...prevCloseness },
    secretAdmirer: {
      stage: chapter.stage,
      lastTriggeredDay: state.day,
      revealed: chapter.stage >= 5 || Boolean(state.secretAdmirer?.revealed),
      admirerCharId,
      admirerGender,
      closeness: clamp(
        (state.secretAdmirer?.closeness ?? 0) + (choice.closenessDelta ?? 0),
        0,
        100
      ),
      savedPolaroid:
        Boolean(state.secretAdmirer?.savedPolaroid) || Boolean(choice.savePolaroid),
    },
  };

  if (choice.moneyDelta) {
    next.money += choice.moneyDelta;
    next.bankHistory = addBankTx(
      next.bankHistory,
      chapter.stage >= 5
        ? `Hadiah ${admirerMeta.name}`
        : 'Kejutan Pengagum Rahasia',
      choice.moneyDelta,
      next.minuteOfDay,
      next.day
    );
  }
  if (choice.energyDelta) next.energy = clamp(next.energy + choice.energyDelta, 0, 100);
  if (choice.batteryDelta) next.battery = clamp(next.battery + choice.batteryDelta, 0, 100);
  if (choice.overthinkDelta) next.overthinking = clamp(next.overthinking + choice.overthinkDelta, 0, 100);
  if (choice.reputationDelta) next.reputationScore = clamp(next.reputationScore + choice.reputationDelta, 0, 100);
  if (choice.fridgeFoodDelta) next.fridgeFoodCount += choice.fridgeFoodDelta;
  if (choice.unlockMysteryDay) next = discoverMystery(next, choice.unlockMysteryDay);

  if (choice.closenessDelta) {
    next.characterCloseness = {
      ...next.characterCloseness,
      [admirerCharId]: clamp(
        (next.characterCloseness[admirerCharId] ?? 0) + choice.closenessDelta,
        0,
        100
      ),
    };
  }

  const labelTitle =
    chapter.stage >= 5
      ? `Identitas Terbuka: ${admirerMeta.name} (${admirerMeta.room})`
      : `Pengagum Rahasia · Tahap ${chapter.stage}`;

  next.mysteryNotes = addDiaryNote(
    next.mysteryNotes,
    next.day,
    labelTitle,
    `${choice.outcomeReply} (${choice.rewardLabel})`,
    'twist'
  );

  return enforceOwnerMoney(next);
}

