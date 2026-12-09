export type Gender = 'cewek' | 'cowok';
export type TabId = 'kosan' | 'kerja' | 'chat' | 'sosmed' | 'hp';
export type HpAppId = 'home' | 'toko' | 'upgrade' | 'mbanking' | 'peta' | 'catatan';
export type NeighborId = 'sebelah' | 'warung' | 'depan';
export type ContactId = NeighborId | 'ibu_kos' | 'bos';

export type ReputationLabel = 'Baik' | 'Biasa' | 'Cuek' | 'Pelit';
export type CastCharacterId = 'adit' | 'saka' | 'dito' | 'naya' | 'rara' | 'kirana';

export interface CastCharacterMeta {
  id: CastCharacterId;
  name: string;
  gender: Gender;
  room: string;
  emoji: string;
  badgeColor: string;
  personality: string;
}

export interface SecretAdmirerState {
  stage: number; // 0..5 completed
  lastTriggeredDay: number;
  revealed: boolean;
  admirerCharId: 'saka' | 'naya';
  admirerGender: Gender;
  closeness: number;
  savedPolaroid: boolean;
}

export interface SecretAdmirerChoice {
  id: 'A' | 'B' | 'C';
  text: string;
  outcomeReply: string;
  rewardLabel: string;
  moneyDelta?: number;
  energyDelta?: number;
  batteryDelta?: number;
  overthinkDelta?: number;
  reputationDelta?: number;
  fridgeFoodDelta?: number;
  closenessDelta?: number;
  savePolaroid?: boolean;
  unlockMysteryDay?: number;
}

export interface SecretAdmirerChapter {
  stage: number;
  minDay: number;
  title: string;
  giftBanner: string;
  isPolaroidBlur?: boolean;
  isUnknownChat?: boolean;
  getText: (admirerName: string, admirerGender: Gender) => string;
  getChoices: (admirerName: string) => SecretAdmirerChoice[];
}

export interface NeighborProfile {
  id: NeighborId;
  secretName: string;
  gender: Gender;
  roleLabel: string;
  defaultSub: string;
  personality: string;
  avatarUrl: string;
  roleEmoji: string;
  closeness: number; // 0-100
  interactions: number;
  nameUnlocked: boolean;
  isDating: boolean;
  movedOut: boolean;
  lastPlayerReplyDay: number;
  lastNpcMsgDay: number;
  hasPendingReply: boolean;
}

export interface ChatChoice {
  id: string;
  text: string;
  replyFromNpc: string;
  moneyDelta?: number;
  energyDelta?: number;
  overthinkDelta?: number;
  closenessDelta?: number;
  reputationDelta?: number;
  batteryDelta?: number;
  quotaDelta?: number;
  toast?: string;
  challengeOutcomeTag?: string;
}

export interface ChatMessage {
  id: string;
  contactId: ContactId;
  sender: 'npc' | 'player';
  text: string;
  timeStr: string;
  day: number;
  read: boolean;
}

export interface LockNotif {
  id: string;
  app: string;
  title: string;
  body: string;
  timeStr: string;
  targetTab: TabId;
  targetContact?: ContactId;
  targetHpApp?: HpAppId;
}

export interface BankTx {
  id: string;
  title: string;
  amount: number; // positive = masuk, negative = keluar
  timeStr: string;
  day: number;
}

export interface FeedComment {
  author: string;
  text: string;
}

export interface FeedPost {
  id: string;
  authorId: ContactId | 'komunitas';
  fallbackLabel: string;
  timeAgo: string;
  content: string;
  tag: string;
  likes: number;
  liked: boolean;
  comments: FeedComment[];
}

export type JobKey = 'ngojek' | 'freelance' | 'warung' | 'barista' | 'kasir' | 'kurir';

export interface JobRankEntry {
  shifts: number;
  rank: number; // 1..5
}

export interface HousingLevel {
  level: number;
  title: string;
  placeName: string;
  monthlyRent: number;
  upgradeCost: number;
  minDay: number;
  minWeek: number;
  energyBonusOnSleep: number;
  overthinkReliefOnSleep: number;
  changesSummary: string;
  description: string;
}

export interface DecorItem {
  id: string;
  name: string;
  price: number;
  category: 'nyaman' | 'estetik' | 'kerja';
  desc: string;
  icon: string;
}

export interface WarungItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  desc: string;
  energyGain: number;
  overthinkGain: number;
}

export interface MysteryNote {
  day: number;
  title: string;
  body: string;
  source: 'pintu' | 'kucing' | 'jendela' | 'kulkas' | 'tantangan' | 'twist';
}

export interface ActiveChallenge {
  id: string;
  type:
    | 'bayar_kos'
    | 'pinjam_charger'
    | 'sakit_sendirian'
    | 'tanggal_tua'
    | 'klien_ngamuk'
    | 'naik_harga_kos'
    | 'temen_utang';
  title: string;
  deadlineText: string; // e.g. "Ditunggu sampai jam 18:00" or "3 hari lagi gajian"
  deadlineDay: number;
  deadlineMinute: number;
  resolved: boolean;
  succeeded?: boolean;
  contactId: ContactId;
  amountDue?: number;
}

export interface DelayedConsequence {
  id: string;
  triggerDay: number;
  kind:
    | 'sebelah_bawa_makan'
    | 'kucing_pulang_balik'
    | 'temen_bayar_utang'
    | 'temen_kabur'
    | 'sakit_gabisa_kerja'
    | 'adit_balikin_50k'
    | 'adit_traktir_nasgor'
    | 'adit_balikin_dompet';
}

export interface AditRandomChoice {
  id: 'A' | 'B' | 'C';
  text: string;
  outcomeReply: string;
  rewardLabel: string;
  moneyDelta?: number;
  energyDelta?: number;
  batteryDelta?: number;
  quotaDelta?: number;
  overthinkDelta?: number;
  closenessDelta?: number;
  reputationDelta?: number;
  fridgeFoodDelta?: number;
  followerDelta?: number;
  unlockBarista?: boolean;
  unlockMysteryDay?: number;
  scheduleDelayed?: {
    delayDays: number;
    kind: 'adit_balikin_50k' | 'adit_traktir_nasgor' | 'adit_balikin_dompet';
  };
  scheduleAditMoveDays?: number;
  addSosmedPhotoPost?: boolean;
}

export interface AditRandomStory {
  id: string;
  characterId: CastCharacterId;
  characterName: string;
  characterGender: Gender;
  characterRoom: string;
  characterEmoji: string;
  title: string;
  text: string;
  choices: AditRandomChoice[];
}

export interface StoryChoice {
  id: string; // 'A' | 'B' | 'C'
  text: string;
  outcomeReply: string;
  moneyDelta?: number;
  reputationDelta?: number;
  closenessSebelahDelta?: number;
  closenessWarungDelta?: number;
  energyDelta?: number;
  overthinkDelta?: number;
  fridgeFoodDelta?: number;
  unlockSebelahName?: boolean;
  unlockMysteryDay?: number;
  setPathMood?: 'baik' | 'cuek';
  setBroke2AmRule?: boolean;
  moveOutSebelah?: boolean;
  toast?: string;
}

export interface StoryChapter {
  id: string;
  order: number;
  minDay: number;
  minHour?: number;
  speakerId: ContactId | 'kucing';
  speakerName: string;
  getText: (state: GameState) => string;
  getChoices: (state: GameState) => StoryChoice[];
}

export type KosanChallengeKind =
  | 'bayar_kos'
  | 'ngojek_3'
  | 'ojol_food_2'
  | 'hemat_3hari'
  | 'dekor_2'
  | 'warung_2'
  | 'jam2_2hari'
  | 'freelance_2'
  | 'naik_pangkat_1'
  | 'barista_kasir_2'
  | 'elus_kucing_3'
  | 'kulkas_2';

export interface KosanChallengeDef {
  id: KosanChallengeKind;
  icon: string;
  title: string;
  description: string;
  target: number;
  unitLabel: string;
  rewardMoney: number;
  rewardSummary: string;
  followUpContact: ContactId;
  followUpMessage: string;
}

export interface KosanChallengeState {
  currentId: KosanChallengeKind;
  accepted: boolean;
  progress: number;
  completedReadyToClaim: boolean;
  snoozedUntilTotalMin: number;
  lastCheckedDay: number;
  hadExpensiveSpendToday: boolean;
  wentOut2AmToday: boolean;
}

export interface CompletedChallengeEntry {
  id: string;
  day: number;
  title: string;
  rewardMoney: number;
}

export interface GameState {
  version: number;
  started: boolean;
  locked: boolean;
  playerName: string;
  gender: Gender;
  fxFlag?: boolean;
  fxSlot?: string | null;
  fxUnlimited?: boolean;
  fxFreeBuy?: boolean;
  allLevelsUnlocked?: boolean;

  // Time
  day: number; // 1..84 (12 weeks)
  minuteOfDay: number; // 0..1439 (starts at 06:00 = 360)
  lastTickAt: number;

  // Hidden internal survival stats
  money: number;
  energy: number; // 0..100
  overthinking: number; // 0..100
  battery: number; // 0..100
  quota: number; // 0..100

  // Reputation
  reputationScore: number; // 0..100
  refusedHelpCount: number;

  // Kosan & Inventory
  housingLevel: number; // 1..5
  ownedDecor: string[];
  fridgeFoodCount: number;
  fridgeHasSecretNote: boolean;
  catPetCountToday: number;
  lastCatPetDay: number;
  catAwayUntilDay: number;
  rentPaidMonth: number;
  currentMonthlyRent: number;
  doorLockedUntilMinute: number; // if unpaid rent locks room for 1h

  // Stories, Rotating Cast Random Events, Secret Admirer & Kosan Popup Challenges
  completedStoryIds: string[];
  storyMoodScore: number; // positive = romantic/kind, negative = cuek/sad
  broke2AmRule: boolean;
  baristaUnlocked: boolean;
  aditMoveScheduledDay: number;
  lastAditStoryId: string | null;
  lastRandomCharacterId: CastCharacterId | null;
  nextAditStoryAt: number;
  characterCloseness: Record<CastCharacterId, number>;
  secretAdmirer: SecretAdmirerState;
  sosmedFollowers: number;
  kosanChallenge: KosanChallengeState;
  completedChallengeHistory: CompletedChallengeEntry[];

  // Career, Challenges, Consequences & Plot Twists
  jobProgress: Record<JobKey, JobRankEntry>;
  tutorialDone: boolean;
  activeChallenge: ActiveChallenge | null;
  completedChallengeIds: string[];
  triggeredPlotTwists: number[]; // [1, 2, 3, 4, 5]
  delayedConsequences: DelayedConsequence[];
  careerPath: 'serabutan' | 'pemilik_warung' | 'agency_tetap';
  cannotWorkOnDay: number;
  ojolBannedOnDay: number;
  clientLostForever: boolean;
  tanggalTuaStartDay: number; // 0 if inactive

  // Mysteries & Autonomous World
  discoveredMysteries: number[];
  mysteryNotes: MysteryNote[];
  warungClosedUntilDay: number;
  kamar03Mood: 'biasa' | 'mendadak_kaya' | 'galau';

  // Neighbors & Romance
  neighbors: Record<NeighborId, NeighborProfile>;
  activePartnerId: NeighborId | null;

  // Chat & Notifications
  messages: ChatMessage[];
  pendingChoices: Partial<Record<ContactId, ChatChoice[]>>;
  unreadCounts: Record<ContactId, number>;
  lockNotifs: LockNotif[];
  lastCriticalAlertAt: number;

  // Economy & Feed
  bankHistory: BankTx[];
  feedPosts: FeedPost[];
  lastFeedDay: number;

  // Milestones / Endless Tracking
  triggeredUjianWeeks: number[];
  endingReached: 'none' | 'bertahan_jomblo' | 'bertahan_pacaran' | 'pulang_kampung';
  soundEnabled: boolean;
}
