import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Home,
  MessageSquare,
  Package,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { sfx } from './audio';
import { ChatTab } from './components/ChatTab';
import { HpTab } from './components/HpTab';
import { KerjaTab } from './components/KerjaTab';
import { KosanTab } from './components/KosanTab';
import {
  AditRandomPopup,
  ChallengeCompletePopup,
  ChallengeOfferPopup,
  SecretAdmirerPopup,
  StoryPopupModal,
} from './components/KosanPopups';
import { Lockscreen } from './components/Lockscreen';
import { Onboarding, WelcomeBackScreen } from './components/Onboarding';
import { SosmedTab } from './components/SosmedTab';
import { TopStatusBar } from './components/TopStatusBar';
import { CAST_NEIGHBORS, HOUSING_LEVELS, UJIAN_SCENARIOS } from './data';
import {
  OWNER_UNLIMITED_AMOUNT,
  addBankTx,
  addDiaryNote,
  advanceChallengeProgress,
  advanceMinutes,
  applyAditRandomChoice,
  applyChoiceOutcome,
  applySecretAdmirerChoice,
  applyStoryChoice,
  buyDecorItem,
  claimChallengeReward,
  clamp,
  clearSave,
  createInitialState,
  discoverMystery,
  enforceOwnerMoney,
  formatRupiah,
  formatTimeStr,
  getChallengeDef,
  getCriticalAlert,
  getHousing,
  getJobRankInfo,
  getMonthNumber,
  getNextEligibleStory,
  getNextSecretAdmirerChapter,
  getTimePeriod,
  getWeekNumber,
  isFreeBuyActive,
  isTrueOwner,
  loadGame,
  loadPlayerIdentity,
  pickRandomAditStory,
  processOfflineProgress,
  releaseDeviceOwnerLock,
  saveGame,
  savePlayerIdentity,
  scheduleNextAditStoryTimestamp,
  tryVerifyAndActivateOwner,
} from './engine';
import type {
  AditRandomChoice,
  AditRandomStory,
  ChatChoice,
  ContactId,
  GameState,
  Gender,
  HpAppId,
  JobKey,
  LockNotif,
  SecretAdmirerChapter,
  SecretAdmirerChoice,
  StoryChapter,
  StoryChoice,
  TabId,
  WarungItem,
} from './types';

export default function App() {
  const [state, setState] = useState<GameState | null>(() => {
    const identity = loadPlayerIdentity();
    if (!identity) return null;
    const saved = loadGame();
    if (!saved) return null;
    return enforceOwnerMoney(processOfflineProgress(saved).state);
  });
  const [welcomePassed, setWelcomePassed] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<TabId>('kosan');
  const [activeChatContact, setActiveChatContact] = useState<ContactId | null>(null);
  const [activeHpApp, setActiveHpApp] = useState<HpAppId>('home');
  const [toast, setToast] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmResetStep, setConfirmResetStep] = useState(false);
  const [showOwnerMenu, setShowOwnerMenu] = useState(false);
  const [confirmReleaseOwner, setConfirmReleaseOwner] = useState(false);
  const [showOwnerVerify, setShowOwnerVerify] = useState(false);
  const [ownerVerifyCode, setOwnerVerifyCode] = useState('');
  const [ownerVerifyError, setOwnerVerifyError] = useState<string | null>(null);
  const [movingPhase, setMovingPhase] = useState<'none' | 'packing' | 'confetti'>('none');
  const [movingTargetTitle, setMovingTargetTitle] = useState('');
  const [activeStory, setActiveStory] = useState<StoryChapter | null>(null);
  const [activeSecretAdmirer, setActiveSecretAdmirer] = useState<SecretAdmirerChapter | null>(null);
  const [activeAditStory, setActiveAditStory] = useState<AditRandomStory | null>(null);
  const [aditErrorMsg, setAditErrorMsg] = useState<string | null>(null);
  const [showChallengeOffer, setShowChallengeOffer] = useState(false);
  const [showChallengeComplete, setShowChallengeComplete] = useState(false);
  const [queuedNeighborStories, setQueuedNeighborStories] = useState<AditRandomStory[]>([]);
  const [initialStoryArmed, setInitialStoryArmed] = useState(false);
  const [challengeOfferArmed, setChallengeOfferArmed] = useState(false);
  const lastPopupClosedAtRef = useRef<number>(Date.now());
  const lastSavedAtRef = useRef<number>(0);
  const prevStoryNotifRef = useRef<number>(0);
  const prevChallengeNotifRef = useRef<number>(0);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Auto-open interactive tutorial once for first-time players after entering Kosan
  useEffect(() => {
    if (state && state.started && welcomePassed && !state.locked && !state.tutorialDone) {
      setTutorialStep(0);
      setShowHelp(true);
    }
  }, [state?.started, welcomePassed, state?.locked, state?.tutorialDone]);

  // Smooth auto-save (throttled every 2.5s for 1s clock ticks, immediate on key state changes)
  useEffect(() => {
    if (!state) return;
    const now = Date.now();
    if (now - lastSavedAtRef.current >= 2500) {
      saveGame(state);
      lastSavedAtRef.current = now;
      return;
    }
    const t = setTimeout(() => {
      saveGame(state);
      lastSavedAtRef.current = Date.now();
    }, 1200);
    return () => clearTimeout(t);
  }, [state]);

  // Responsive 1-second game clock (1 in-game hour per real minute) + owner balance guard
  useEffect(() => {
    if (!state || !state.started) return;
    const timer = setInterval(() => {
      setState((prev) => {
        if (!prev) return prev;
        const next = advanceMinutes(prev, 1);
        const now = Date.now();
        if (now - (next.lastCriticalAlertAt || 0) > 60000) {
          const alert = getCriticalAlert(next);
          if (alert) {
            next.lastCriticalAlertAt = now;
            setToast(alert);
            sfx.alert(next.soundEnabled);
          }
        }
        return enforceOwnerMoney(next);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state?.started]);

  // Arm Cerita & Tantangan notification badges smoothly after entering game (NO auto-popups!)
  useEffect(() => {
    if (!state || !state.started || !welcomePassed || state.locked) {
      setInitialStoryArmed(false);
      return;
    }
    if (initialStoryArmed) return;
    const t = setTimeout(() => {
      setInitialStoryArmed(true);
    }, 4500);
    return () => clearTimeout(t);
  }, [state?.started, welcomePassed, state?.locked, initialStoryArmed]);

  useEffect(() => {
    if (!state || !state.started || !welcomePassed || state.locked) {
      setChallengeOfferArmed(false);
      return;
    }
    const kc = state.kosanChallenge;
    if (!kc || kc.accepted || kc.completedReadyToClaim) {
      return;
    }
    const totalMinNow = state.day * 1440 + state.minuteOfDay;
    if (totalMinNow < (kc.snoozedUntilTotalMin || 0)) {
      if (challengeOfferArmed) setChallengeOfferArmed(false);
      return;
    }
    if (challengeOfferArmed) return;
    const t = setTimeout(() => {
      setChallengeOfferArmed(true);
    }, 6500);
    return () => clearTimeout(t);
  }, [
    state?.started,
    welcomePassed,
    state?.locked,
    state?.day,
    state?.minuteOfDay,
    state?.kosanChallenge?.accepted,
    state?.kosanChallenge?.completedReadyToClaim,
    state?.kosanChallenge?.snoozedUntilTotalMin,
    challengeOfferArmed,
  ]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const queuedStoriesRef = useRef(queuedNeighborStories);
  queuedStoriesRef.current = queuedNeighborStories;

  // Queue rotating 6-cast neighbor stories in background without interrupting gameplay
  useEffect(() => {
    if (!state || !state.started || !welcomePassed || state.locked) return;
    const interval = setInterval(() => {
      const curState = stateRef.current;
      const curQueue = queuedStoriesRef.current;
      if (!curState || !curState.started || curState.locked) return;
      if (curQueue.length >= 5) return;
      if (Date.now() < (curState.nextAditStoryAt || 0)) return;

      const picked = pickRandomAditStory(
        curState,
        curQueue.map((item) => item.id)
      );
      if (!picked) return;

      setQueuedNeighborStories((q) =>
        q.length >= 5 || q.some((x) => x.id === picked.id) ? q : [...q, picked]
      );
      setState((prev) =>
        prev
          ? {
              ...prev,
              lastAditStoryId: picked.id,
              lastRandomCharacterId: picked.characterId,
              nextAditStoryAt: scheduleNextAditStoryTimestamp(),
            }
          : prev
      );
    }, 2000);
    return () => clearInterval(interval);
  }, [state?.started, welcomePassed, state?.locked]);

  // Precompute Cerita & Tantangan notification badge counts before early returns (hooks stay unconditional)
  const eligibleMainStory =
    state && state.started && welcomePassed && !state.locked && initialStoryArmed
      ? getNextEligibleStory(state)
      : null;
  const eligibleAdmirer =
    state && state.started && welcomePassed && !state.locked && initialStoryArmed
      ? getNextSecretAdmirerChapter(state)
      : null;
  const storyNotifCount =
    state && state.started && welcomePassed && !state.locked
      ? (eligibleMainStory ? 1 : 0) +
        (eligibleAdmirer ? 1 : 0) +
        queuedNeighborStories.length
      : 0;

  const kcState = state?.kosanChallenge;
  const totalMinForNotif = state ? state.day * 1440 + state.minuteOfDay : 0;
  const canOfferChallenge = Boolean(
    state &&
      state.started &&
      welcomePassed &&
      !state.locked &&
      kcState &&
      !kcState.accepted &&
      !kcState.completedReadyToClaim &&
      challengeOfferArmed &&
      totalMinForNotif >= (kcState.snoozedUntilTotalMin || 0)
  );
  const challengeReadyToClaim = Boolean(
    state && state.started && welcomePassed && !state.locked && kcState?.completedReadyToClaim
  );
  const challengeNotifCount = challengeReadyToClaim ? 1 : canOfferChallenge ? 1 : 0;

  // Play gentle notification chime when Cerita / Tantangan badge counts increase
  useEffect(() => {
    if (state && storyNotifCount > prevStoryNotifRef.current) {
      sfx.message(state.soundEnabled);
    }
    prevStoryNotifRef.current = storyNotifCount;
  }, [storyNotifCount, state]);

  useEffect(() => {
    if (state && challengeNotifCount > prevChallengeNotifRef.current) {
      if (challengeReadyToClaim) {
        sfx.success(state.soundEnabled);
      } else {
        sfx.click(state.soundEnabled);
      }
    }
    prevChallengeNotifRef.current = challengeNotifCount;
  }, [challengeNotifCount, challengeReadyToClaim, state]);

  const handleStartGame = (
    name: string,
    gender: Gender,
    fxFlag = false,
    fxSlot: string | null = null
  ) => {
    const fresh = createInitialState(name, gender, fxFlag, fxSlot);
    lastPopupClosedAtRef.current = Date.now();
    prevStoryNotifRef.current = 0;
    prevChallengeNotifRef.current = 0;
    setQueuedNeighborStories([]);
    setInitialStoryArmed(false);
    setChallengeOfferArmed(false);
    setState(fresh);
    setWelcomePassed(true);
    setActiveTab('kosan');
    setActiveChatContact(null);
    setActiveHpApp('home');
    setShowOwnerMenu(false);
    sfx.success(true);
  };

  if (!state) {
    return <Onboarding onStart={handleStartGame} />;
  }

  if (!welcomePassed) {
    return (
      <WelcomeBackScreen
        state={state}
        onContinue={() => {
          sfx.click(state.soundEnabled);
          lastPopupClosedAtRef.current = Date.now();
          setState((prev) => (prev ? enforceOwnerMoney({ ...prev, locked: false }) : prev));
          setWelcomePassed(true);
        }}
        onSwitchAccount={() => {
          clearSave();
          prevStoryNotifRef.current = 0;
          prevChallengeNotifRef.current = 0;
          setQueuedNeighborStories([]);
          setInitialStoryArmed(false);
          setChallengeOfferArmed(false);
          setState(null);
          setWelcomePassed(false);
        }}
      />
    );
  }

  const handleUnlock = (notif?: LockNotif) => {
    sfx.click(state.soundEnabled);
    setState((prev) => (prev ? { ...prev, locked: false } : prev));
    if (notif) {
      setActiveTab(notif.targetTab);
      if (notif.targetContact) {
        setActiveChatContact(notif.targetContact);
        setState((prev) =>
          prev
            ? {
                ...prev,
                locked: false,
                unreadCounts: {
                  ...prev.unreadCounts,
                  [notif.targetContact!]: 0,
                },
              }
            : prev
        );
      }
      if (notif.targetHpApp) {
        setActiveHpApp(notif.targetHpApp);
      }
    }
  };

  if (state.locked) {
    return (
      <div className="h-full w-full bg-slate-900 flex justify-center overflow-hidden">
        <div className="w-full max-w-[420px] h-full flex flex-col overflow-hidden">
          <Lockscreen state={state} onUnlock={handleUnlock} />
        </div>
      </div>
    );
  }

  const totalUnread = (Object.values(state.unreadCounts) as number[]).reduce(
    (sum, n) => sum + (n || 0),
    0
  );

  // Dynamic 3D sky backdrop matching time of day
  const period = getTimePeriod(state.minuteOfDay);
  const skyGradient =
    period === 'MALEM' || period === 'TIDUR'
      ? 'from-slate-900 via-indigo-950 to-slate-800'
      : period === 'SORE'
        ? 'from-orange-300 via-rose-200 to-amber-100'
        : 'from-sky-300 via-blue-200 to-cyan-100';

  // Check Ujian weeks (3, 6, 9)
  const currentWeek = getWeekNumber(state.day);
  const activeUjianWeek =
    UJIAN_SCENARIOS[currentWeek] &&
    !state.triggeredUjianWeeks.includes(currentWeek)
      ? currentWeek
      : null;

  const handleUjianChoice = (payOption: boolean) => {
    if (!activeUjianWeek) return;
    const scenario = UJIAN_SCENARIOS[activeUjianWeek];
    const freeBuy = isFreeBuyActive(state);
    setState((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        triggeredUjianWeeks: [...prev.triggeredUjianWeeks, activeUjianWeek],
      };
      if (payOption && scenario.cost > 0) {
        if (!freeBuy) {
          next.money -= scenario.cost;
        }
        next.bankHistory = addBankTx(
          next.bankHistory,
          freeBuy ? `${scenario.title} (GRATIS)` : scenario.title,
          freeBuy ? 0 : -scenario.cost,
          next.minuteOfDay,
          next.day
        );
        next.overthinking = clamp(next.overthinking - 6, 0, 100);
        next.reputationScore = clamp(next.reputationScore + 4, 0, 100);
      } else {
        next.overthinking = clamp(next.overthinking + 10, 0, 100);
        next.energy = clamp(next.energy - 8, 0, 100);
      }
      return enforceOwnerMoney(next);
    });
    sfx.click(state.soundEnabled);
    showToast('Ujian minggu ini berhasil kamu lewati.');
  };

  // --- KOSAN HANDLERS ---
  const handleSleep = (hours: number) => {
    sfx.success(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const housing = getHousing(prev.housingLevel);
      const hasTopper = prev.ownedDecor.includes('kasur_tebal');
      const hasLamp = prev.ownedDecor.includes('lampu_warm');
      const mins = hours === 8 ? 24 * 60 - prev.minuteOfDay + 360 : hours * 60;
      const safeMins = mins > 0 ? mins : 480;
      const next = advanceMinutes(prev, safeMins);
      next.energy = clamp(
        next.energy +
          (hours >= 6 ? 65 : 25) +
          housing.energyBonusOnSleep +
          (hasTopper ? 10 : 0),
        0,
        100
      );
      next.overthinking = clamp(
        next.overthinking -
          (hours >= 6 ? 25 : 10) -
          housing.overthinkReliefOnSleep -
          (hasLamp ? 6 : 0),
        0,
        100
      );
      return enforceOwnerMoney(next);
    });
    showToast(hours >= 6 ? 'Tidur nyenyak sampai pagi!' : 'Lumayan seger abis rebahan.');
  };

  const handleEatFridge = () => {
    sfx.click(state.soundEnabled);
    setState((prev) => {
      if (!prev || prev.fridgeFoodCount <= 0) return prev;
      let next = advanceMinutes(prev, 15);
      next.fridgeFoodCount -= 1;
      next.energy = clamp(next.energy + 30, 0, 100);
      next.overthinking = clamp(next.overthinking - 6, 0, 100);
      next = advanceChallengeProgress(next, 'kulkas_2', 1);
      return enforceOwnerMoney(next);
    });
    showToast('Makanan hangat dari kulkas bikin tenaga balik!');
  };

  const handleBuyWarung = (item: WarungItem) => {
    const freeBuy = isFreeBuyActive(state);
    if (
      !freeBuy &&
      state.tanggalTuaStartDay > 0 &&
      item.id !== 'indomie_telor' &&
      item.id !== 'es_teh' &&
      item.id !== 'gorengan'
    ) {
      sfx.alert(state.soundEnabled);
      showToast('Mode Tanggal Tua aktif! Hemat dulu pakai Indomie atau stok kulkas.');
      return;
    }
    if (!freeBuy && state.money < item.price) {
      sfx.alert(state.soundEnabled);
      showToast('Saldo M-Banking belum cukup buat beli menu ini.');
      return;
    }
    sfx.money(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const free = isFreeBuyActive(prev);
      const next = advanceMinutes(prev, 20);
      if (!free) {
        next.money -= item.price;
      }
      if (!free && item.price > 20000 && next.kosanChallenge) {
        next.kosanChallenge = {
          ...next.kosanChallenge,
          hadExpensiveSpendToday: true,
        };
      }
      next.energy = clamp(next.energy + item.energyGain, 0, 100);
      next.overthinking = clamp(next.overthinking + item.overthinkGain, 0, 100);
      next.bankHistory = addBankTx(
        next.bankHistory,
        free ? `Warung Depan (GRATIS): ${item.name}` : `Warung Depan: ${item.name}`,
        free ? 0 : -item.price,
        next.minuteOfDay,
        next.day
      );
      if (!prev.neighbors.warung.movedOut) {
        const w = { ...next.neighbors.warung };
        w.closeness = clamp(w.closeness + 5, 0, 100);
        w.interactions += 1;
        if (!w.nameUnlocked && (w.interactions >= 5 || w.closeness >= 70)) {
          w.nameUnlocked = true;
          next.messages = [
            ...next.messages,
            {
              id: `w_intro_${Date.now()}`,
              contactId: 'warung',
              sender: 'npc',
              text: `Sering jajan di sini tapi kita belum kenalan ya! Panggil aja ${w.secretName}.`,
              timeStr: formatTimeStr(next.minuteOfDay),
              day: next.day,
              read: false,
            },
          ];
          next.unreadCounts = {
            ...next.unreadCounts,
            warung: (next.unreadCounts.warung || 0) + 1,
          };
        }
        next.neighbors = { ...next.neighbors, warung: w };
      }
      return enforceOwnerMoney(next);
    });
    showToast(freeBuy ? `Ambil gratis ${item.name}! 👑` : `Kenyang makan ${item.name}!`);
  };

  const handleChargePhone = () => {
    sfx.click(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const next = advanceMinutes(prev, 30);
      next.battery = 100;
      return enforceOwnerMoney(next);
    });
    showToast('Baterai HP udah penuh 100%!');
  };

  const handlePetCat = (): string | null => {
    sfx.purr(state.soundEnabled);
    let noteText: string | null = null;
    setState((prev) => {
      if (!prev) return prev;
      let next = {
        ...prev,
        overthinking: clamp(prev.overthinking - 8, 0, 100),
        catPetCountToday:
          prev.lastCatPetDay === prev.day ? prev.catPetCountToday + 1 : 1,
        lastCatPetDay: prev.day,
      };
      next = advanceChallengeProgress(next, 'elus_kucing_3', 1);
      if (next.day >= 2 && !next.discoveredMysteries.includes(2)) {
        next = discoverMystery(next, 2);
        noteText =
          'Kucing oren ngejatuhin kertas kecil dari kalungnya: "jangan keluar jam 2 pagi".';
      }
      return enforceOwnerMoney(next);
    });
    return noteText;
  };

  const handleInspectDoor = (): string => {
    sfx.click(state.soundEnabled);
    const curHour = Math.floor(state.minuteOfDay / 60);
    if (curHour === 2) {
      setState((prev) =>
        prev
          ? {
              ...prev,
              kosanChallenge: { ...prev.kosanChallenge, wentOut2AmToday: true },
            }
          : prev
      );
    }
    if (state.day >= 1 && !state.discoveredMysteries.includes(1)) {
      setState((prev) => {
        if (!prev) return prev;
        const next = discoverMystery(prev, 1);
        next.fridgeFoodCount += 1;
        return enforceOwnerMoney(next);
      });
      return 'Di depan pintu ada sebungkus makanan hangat tanpa nama pengirim. Tetangga sebelah pas ditanya gak ada yang ngaku.';
    }
    return 'Lorong depan sepi. Lampu teras menyala tenang.';
  };

  const handleInspectWindow = (): string => {
    sfx.click(state.soundEnabled);
    if (state.day >= 3 && !state.discoveredMysteries.includes(3)) {
      setState((prev) => (prev ? discoverMystery(prev, 3) : prev));
      return 'Dari balik jendela terdengar petikan musik gitar pelan dari Kamar Sebelah, padahal dulu katanya kamar itu kosong.';
    }
    return 'Angin kota berhembus pelan lewat celah jendela kamar.';
  };

  const handleInspectFridgeNote = (): string | null => {
    if (state.day >= 4 && !state.discoveredMysteries.includes(4)) {
      setState((prev) => (prev ? discoverMystery(prev, 4) : prev));
      return 'Di pintu kulkas ada sticky note kuning: "buat kamu, jangan bilang siapa-siapa."';
    }
    return null;
  };

  const handlePayKosQuick = () => {
    const freeBuy = isFreeBuyActive(state);
    const rentAmount = state.currentMonthlyRent || 500000;
    if (!freeBuy && state.money < rentAmount) {
      sfx.alert(state.soundEnabled);
      showToast(`Saldo belum cukup ${formatRupiah(rentAmount)}! Kerja dulu yuk.`);
      return;
    }
    sfx.money(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const free = isFreeBuyActive(prev);
      const dueCost = prev.currentMonthlyRent || 500000;
      let next = { ...prev };
      if (!free) {
        next.money -= dueCost;
      }
      next.rentPaidMonth = Math.max(next.rentPaidMonth, getMonthNumber(next.day));
      next.reputationScore = clamp(next.reputationScore + 10, 0, 100);
      next.bankHistory = addBankTx(
        next.bankHistory,
        free ? 'Bayar Uang Kos Bulan Ini (GRATIS)' : 'Bayar Uang Kos Bulan Ini',
        free ? 0 : -dueCost,
        next.minuteOfDay,
        next.day
      );
      if (next.activeChallenge?.type === 'bayar_kos') {
        next.completedChallengeIds = [...next.completedChallengeIds, next.activeChallenge.id];
        next.activeChallenge = null;
      }
      const pending = { ...next.pendingChoices };
      if (pending.ibu_kos?.some((c) => c.challengeOutcomeTag === 'pay_kos_500k')) {
        delete pending.ibu_kos;
        next.pendingChoices = pending;
      }
      next = advanceChallengeProgress(next, 'bayar_kos', dueCost, true);
      return enforceOwnerMoney(next);
    });
    showToast(freeBuy ? 'Sewa kos dilunasi GRATIS! 👑' : 'Uang kos bulan ini lunas!');
  };

  const handleStoryChoice = (choice: StoryChoice) => {
    if (!activeStory) return;
    sfx.click(state.soundEnabled);
    setState((prev) => (prev ? enforceOwnerMoney(applyStoryChoice(prev, activeStory, choice)) : prev));
    if (choice.toast) {
      showToast(choice.toast);
    }
    lastPopupClosedAtRef.current = Date.now();
    setActiveStory(null);
  };

  const handleAditRandomChoice = (choice: AditRandomChoice): boolean => {
    if (!activeAditStory) return false;
    const res = applyAditRandomChoice(state, activeAditStory, choice);
    if (!res.ok) {
      sfx.alert(state.soundEnabled);
      setAditErrorMsg(res.error || 'Saldo belum cukup!');
      return false;
    }
    sfx.success(state.soundEnabled);
    setAditErrorMsg(null);
    lastPopupClosedAtRef.current = Date.now();
    setState(res.state);
    return true;
  };

  const handleAutoDismissAdit = () => {
    lastPopupClosedAtRef.current = Date.now();
    setActiveAditStory(null);
    setAditErrorMsg(null);
    setState((prev) =>
      prev ? { ...prev, nextAditStoryAt: scheduleNextAditStoryTimestamp() } : prev
    );
  };

  const handleSecretAdmirerChoice = (choice: SecretAdmirerChoice) => {
    if (!activeSecretAdmirer) return;
    sfx.heart(state.soundEnabled);
    const stageCompleted = activeSecretAdmirer.stage;
    const admirerCharId = state.gender === 'cewek' ? 'saka' : 'naya';
    const admirerName = CAST_NEIGHBORS[admirerCharId].name;
    setState((prev) =>
      prev ? applySecretAdmirerChoice(prev, activeSecretAdmirer, choice) : prev
    );
    lastPopupClosedAtRef.current = Date.now();
    setActiveSecretAdmirer(null);
    if (stageCompleted >= 5) {
      showToast(`Identitas terbuka! Pengagum rahasiamu adalah ${admirerName}!`);
    } else {
      showToast(`Kamu dapat: ${choice.rewardLabel}`);
    }
  };

  const handleAcceptChallenge = () => {
    sfx.click(state.soundEnabled);
    setState((prev) =>
      prev
        ? {
            ...prev,
            kosanChallenge: { ...prev.kosanChallenge, accepted: true },
          }
        : prev
    );
    lastPopupClosedAtRef.current = Date.now();
    setChallengeOfferArmed(false);
    setShowChallengeOffer(false);
    showToast('Tantangan diterima! Cek targetmu di atas kamar.');
  };

  const handleSnoozeChallenge = () => {
    sfx.click(state.soundEnabled);
    if (!state.kosanChallenge?.accepted) {
      setState((prev) => {
        if (!prev) return prev;
        const totalMin = prev.day * 1440 + prev.minuteOfDay + 45;
        return {
          ...prev,
          kosanChallenge: {
            ...prev.kosanChallenge,
            snoozedUntilTotalMin: totalMin,
          },
        };
      });
      setChallengeOfferArmed(false);
    }
    lastPopupClosedAtRef.current = Date.now();
    setShowChallengeOffer(false);
  };

  const handleClaimChallengeReward = () => {
    const def = getChallengeDef(state.kosanChallenge.currentId);
    sfx.money(state.soundEnabled);
    setState((prev) => (prev ? claimChallengeReward(prev) : prev));
    lastPopupClosedAtRef.current = Date.now();
    setChallengeOfferArmed(false);
    setShowChallengeComplete(false);
    showToast(`+${formatRupiah(def.rewardMoney)} Hadiah Tantangan masuk M-Banking!`);
  };

  const handleOpenTutorialFromKosan = () => {
    sfx.click(state.soundEnabled);
    setTutorialStep(0);
    setShowHelp(true);
  };

  const handleOpenCeritaFromKosan = () => {
    if (eligibleMainStory) {
      sfx.message(state.soundEnabled);
      setActiveStory(eligibleMainStory);
      return;
    }
    if (eligibleAdmirer) {
      sfx.heart(state.soundEnabled);
      setActiveSecretAdmirer(eligibleAdmirer);
      return;
    }
    if (queuedNeighborStories.length > 0) {
      const [first, ...rest] = queuedNeighborStories;
      setQueuedNeighborStories(rest);
      sfx.message(state.soundEnabled);
      setAditErrorMsg(null);
      setActiveAditStory(first);
      return;
    }
    sfx.click(state.soundEnabled);
    showToast('Belum ada cerita baru, tunggu sebentar ya!');
  };

  const handleOpenTantanganFromKosan = () => {
    if (challengeReadyToClaim) {
      sfx.success(state.soundEnabled);
      setShowChallengeComplete(true);
      return;
    }
    if (canOfferChallenge || state.kosanChallenge?.accepted) {
      sfx.click(state.soundEnabled);
      setShowChallengeOffer(true);
      return;
    }
    sfx.click(state.soundEnabled);
    showToast('Belum ada tantangan baru, tunggu sebentar ya!');
  };

  // --- KERJA HANDLERS (WITH PROMOTION / NAIK PANGKAT) ---
  const handleJobComplete = ({
    jobKey,
    title,
    money,
    energyCost,
    batteryCost,
    quotaCost,
    minutes,
    overthinkDelta = 0,
    reputationDelta = 0,
    fridgeFoodDelta = 0,
    isFoodDelivery = false,
  }: {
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
  }) => {
    const currentShifts = state.jobProgress?.[jobKey]?.shifts ?? 0;
    const prevRank = getJobRankInfo(currentShifts).rank;
    const newRankInfo = getJobRankInfo(currentShifts + 1);
    const promoted = newRankInfo.rank > prevRank;

    if (promoted) {
      sfx.success(state.soundEnabled);
    } else {
      sfx.money(state.soundEnabled);
    }

    setState((prev) => {
      if (!prev) return prev;
      let next = advanceMinutes(prev, minutes);
      const hasPowerbank = next.ownedDecor.includes('powerbank_pro');
      next.money += money;
      next.energy = clamp(next.energy - energyCost, 0, 100);
      next.battery = clamp(
        next.battery - (hasPowerbank ? Math.max(2, batteryCost - 3) : batteryCost),
        5,
        100
      );
      next.quota = clamp(next.quota - quotaCost, 5, 100);
      next.overthinking = clamp(next.overthinking + overthinkDelta, 0, 100);
      if (fridgeFoodDelta > 0) {
        next.fridgeFoodCount += fridgeFoodDelta;
      }
      if (reputationDelta) {
        next.reputationScore = clamp(next.reputationScore + reputationDelta, 0, 100);
      }

      // Update job rank progress
      const entry = next.jobProgress?.[jobKey] ?? { shifts: 0, rank: 1 };
      const nextShifts = entry.shifts + 1;
      const updatedRank = getJobRankInfo(nextShifts);
      next.jobProgress = {
        ...next.jobProgress,
        [jobKey]: { shifts: nextShifts, rank: updatedRank.rank },
      };

      if (updatedRank.rank > entry.rank) {
        next.mysteryNotes = addDiaryNote(
          next.mysteryNotes,
          next.day,
          `Naik Pangkat! Lv.${updatedRank.rank} (${updatedRank.title})`,
          `Selamat! Berkat kerja keras di ${title}, gaji kerja ini sekarang naik jadi ${updatedRank.multiplier}x lipat!`,
          'tantangan'
        );
        next = advanceChallengeProgress(next, 'naik_pangkat_1', 1, true);
      }

      next.bankHistory = addBankTx(
        next.bankHistory,
        title,
        money,
        next.minuteOfDay,
        next.day
      );

      if (jobKey === 'ngojek') {
        next = advanceChallengeProgress(next, 'ngojek_3', 1);
        if (isFoodDelivery) {
          next = advanceChallengeProgress(next, 'ojol_food_2', 1);
        }
      } else if (jobKey === 'freelance') {
        next = advanceChallengeProgress(next, 'freelance_2', 1);
      } else if (jobKey === 'warung') {
        next = advanceChallengeProgress(next, 'warung_2', 1);
      } else if (jobKey === 'barista' || jobKey === 'kasir' || jobKey === 'kurir') {
        next = advanceChallengeProgress(next, 'barista_kasir_2', 1);
      }

      return enforceOwnerMoney(next);
    });

    if (promoted) {
      showToast(
        `🎉 NAIK PANGKAT! Sekarang Lv.${newRankInfo.rank} ${newRankInfo.title} (Gaji ${newRankInfo.multiplier}x)!`
      );
    } else {
      showToast(`+${formatRupiah(money)} masuk ke M-Banking!`);
    }
  };

  const handlePayExpense = (title: string, amount: number, repDelta = 0): boolean => {
    const freeBuy = isFreeBuyActive(state);
    if (!freeBuy && state.money < amount) {
      sfx.alert(state.soundEnabled);
      showToast(`Saldo kurang ${formatRupiah(amount - state.money)} buat bayar bengkel!`);
      return false;
    }
    sfx.money(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const free = isFreeBuyActive(prev);
      const next = advanceMinutes(prev, 20);
      if (!free) {
        next.money -= amount;
      }
      next.reputationScore = clamp(next.reputationScore + repDelta, 0, 100);
      next.bankHistory = addBankTx(
        next.bankHistory,
        free ? `${title} (GRATIS)` : title,
        free ? 0 : -amount,
        next.minuteOfDay,
        next.day
      );
      return enforceOwnerMoney(next);
    });
    return true;
  };

  const handleBanOjol = () => {
    sfx.alert(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const next = advanceMinutes(prev, 15);
      next.ojolBannedOnDay = next.day;
      next.reputationScore = clamp(next.reputationScore - 8, 0, 100);
      next.overthinking = clamp(next.overthinking + 10, 0, 100);
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Akun Ojol Kena Suspend 1 Hari',
        'Terpaksa membatalkan orderan saat motor mogok di tengah jalan.',
        'tantangan'
      );
      return enforceOwnerMoney(next);
    });
    showToast('Orderan dibatalkan. Akun ngojek kena suspend sampai besok.');
  };

  const handleClientBlocked = () => {
    sfx.alert(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const next = advanceMinutes(prev, 10);
      next.clientLostForever = true;
      next.overthinking = clamp(next.overthinking + 10, 0, 100);
      next.reputationScore = clamp(next.reputationScore - 6, 0, 100);
      next.mysteryNotes = addDiaryNote(
        next.mysteryNotes,
        next.day,
        'Blokir Klien Freelance Galak',
        'Memutus kerja sama dengan klien yang marah-marah tanpa menerima bayaran.',
        'tantangan'
      );
      return enforceOwnerMoney(next);
    });
    showToast('Klien diblokir. Mood berantakan tapi kepala agak lega.');
  };

  const handleAdvanceWorkTime = (minutes: number, noteTitle?: string, noteBody?: string) => {
    sfx.click(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      const next = advanceMinutes(prev, minutes);
      if (noteTitle && noteBody) {
        next.mysteryNotes = addDiaryNote(
          next.mysteryNotes,
          next.day,
          noteTitle,
          noteBody,
          'tantangan'
        );
      }
      return enforceOwnerMoney(next);
    });
    showToast(`Waktu berlalu ${minutes} menit, lanjut antar penumpang!`);
  };

  // --- CHAT HANDLER ---
  const handleChooseReply = (contactId: ContactId, choice: ChatChoice) => {
    setState((prev) => {
      if (!prev) return prev;
      const res = applyChoiceOutcome(prev, contactId, choice);
      if (res.errorToast) {
        sfx.alert(prev.soundEnabled);
        showToast(res.errorToast);
        return prev;
      }
      if (res.startedDatingOf) {
        sfx.heart(prev.soundEnabled);
        showToast(`Kamu resmi jadian sama ${res.startedDatingOf}!`);
      } else if (res.unlockedNameOf) {
        sfx.message(prev.soundEnabled);
        showToast(`Akhirnya tau namanya: ${res.unlockedNameOf}!`);
      } else if (choice.toast) {
        sfx.message(prev.soundEnabled);
        showToast(choice.toast);
      } else {
        sfx.message(prev.soundEnabled);
      }
      return res.state;
    });
  };

  // --- SOSMED HANDLERS ---
  const handleToggleLike = (postId: string) => {
    sfx.heart(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        feedPosts: prev.feedPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                liked: !p.liked,
                likes: p.liked ? p.likes - 1 : p.likes + 1,
              }
            : p
        ),
      };
    });
  };

  const handleAddComment = (postId: string, text: string) => {
    sfx.click(state.soundEnabled);
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        feedPosts: prev.feedPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [...p.comments, { author: prev.playerName, text }],
              }
            : p
        ),
      };
    });
  };

  // --- HP SHOP & UPGRADE HANDLERS ---
  const handleBuyDecor = (itemId: string) => {
    const res = buyDecorItem(state, itemId);
    if (!res.ok) {
      sfx.alert(state.soundEnabled);
      showToast(res.message);
      return;
    }
    sfx.money(state.soundEnabled);
    setState(res.state);
    showToast(res.message);
  };

  const handleUpgradeHousing = () => {
    const nextLvl = HOUSING_LEVELS.find((h) => h.level === state.housingLevel + 1);
    if (!nextLvl) return;
    const freeBuy = isFreeBuyActive(state);
    if (!freeBuy && !state.allLevelsUnlocked && state.day < nextLvl.minDay) {
      sfx.alert(state.soundEnabled);
      showToast(`Hunian ini baru tersedia mulai Hari ke-${nextLvl.minDay}.`);
      return;
    }
    if (!freeBuy && state.money < nextLvl.upgradeCost) {
      sfx.alert(state.soundEnabled);
      showToast('Saldo M-Banking belum cukup buat pindah hunian.');
      return;
    }

    sfx.success(state.soundEnabled);
    setMovingTargetTitle(nextLvl.placeName);
    setMovingPhase('packing');

    setTimeout(() => {
      setState((prev) => {
        if (!prev) return prev;
        const free = isFreeBuyActive(prev);
        const next = { ...prev };
        if (!free) {
          next.money -= nextLvl.upgradeCost;
        }
        next.housingLevel = nextLvl.level;
        next.currentMonthlyRent = nextLvl.monthlyRent;
        next.overthinking = clamp(next.overthinking - 15, 0, 100);
        next.reputationScore = clamp(next.reputationScore + 5, 0, 100);
        next.bankHistory = addBankTx(
          next.bankHistory,
          free
            ? `Upgrade Hunian GRATIS: ${nextLvl.placeName}`
            : `Upgrade Hunian: ${nextLvl.placeName}`,
          free ? 0 : -nextLvl.upgradeCost,
          next.minuteOfDay,
          next.day
        );
        next.mysteryNotes = addDiaryNote(
          next.mysteryNotes,
          next.day,
          `Pindah ke ${nextLvl.placeName}`,
          `Resmi upgrade hunian ke Level ${nextLvl.level}! ${nextLvl.changesSummary}`,
          'tantangan'
        );
        next.messages = [
          ...next.messages,
          {
            id: `upg_chat_${Date.now()}`,
            contactId: 'ibu_kos',
            sender: 'npc',
            text: `Wah selamat ya ${next.playerName} udah resmi pindah ke ${nextLvl.placeName}! Semoga makin betah dan lancar rezekinya!`,
            timeStr: formatTimeStr(next.minuteOfDay),
            day: next.day,
            read: false,
          },
        ];
        next.unreadCounts = {
          ...next.unreadCounts,
          ibu_kos: (next.unreadCounts.ibu_kos || 0) + 1,
        };
        return enforceOwnerMoney(next);
      });
      setActiveTab('kosan');
      setActiveHpApp('home');
      setMovingPhase('confetti');
      showToast(`Selamat! Kamu pindah ke ${nextLvl.placeName}!`);

      setTimeout(() => {
        setMovingPhase('none');
      }, 1900);
    }, 1500);
  };

  const handleRenamePlayer = (newName: string) => {
    sfx.click(state.soundEnabled);
    savePlayerIdentity(newName, state.gender);
    setState((prev) => (prev ? { ...prev, playerName: newName } : prev));
    showToast(`Nama profil diganti jadi ${newName}!`);
  };

  const handleReleaseOwnerLock = () => {
    if (!isTrueOwner(state)) return;
    releaseDeviceOwnerLock();
    setState((prev) =>
      prev
        ? {
            ...prev,
            fxFlag: false,
            fxSlot: null,
            fxUnlimited: false,
            fxFreeBuy: false,
          }
        : prev
    );
    setShowOwnerMenu(false);
    setConfirmReleaseOwner(false);
    showToast('Lock Owner di HP ini sudah dilepas.');
  };

  const handleResetAll = () => {
    clearSave();
    prevStoryNotifRef.current = 0;
    prevChallengeNotifRef.current = 0;
    setQueuedNeighborStories([]);
    setInitialStoryArmed(false);
    setChallengeOfferArmed(false);
    setState(null);
    setWelcomePassed(false);
    setShowSettings(false);
    setConfirmResetStep(false);
    setShowOwnerMenu(false);
    setConfirmReleaseOwner(false);
    setActiveStory(null);
    setActiveSecretAdmirer(null);
    setActiveAditStory(null);
    setShowChallengeOffer(false);
    setShowChallengeComplete(false);
  };

  return (
    <div
      className={`h-full w-full bg-gradient-to-b ${skyGradient} flex justify-center overflow-hidden`}
    >
      {/* Centered 420px Phone Shell: 3-Part Vertical Flex (Header -> Scroll Content -> Fixed 78px Bottom Nav) */}
      <div className="w-full max-w-[420px] h-full bg-white/90 flex flex-col overflow-hidden shadow-[0_8px_24px_rgba(15,23,42,0.12)] border-x border-white/60">
        <TopStatusBar
          state={state}
          onToggleSound={() =>
            setState((prev) =>
              prev ? { ...prev, soundEnabled: !prev.soundEnabled } : prev
            )
          }
          onOpenHelp={() => {
            setTutorialStep(0);
            setShowHelp(true);
          }}
          onOpenSettings={() => {
            setConfirmResetStep(false);
            setShowSettings(true);
          }}
          onLockPhone={() =>
            setState((prev) => (prev ? { ...prev, locked: true } : prev))
          }
        />

        {/* Floating Toast */}
        {toast && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[380px] pointer-events-none">
            <div className="bg-slate-900/95 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-lg text-center toast-anim">
              {toast}
            </div>
          </div>
        )}

        {/* 1.5s Moving Boxes Overlay ("Pindahan...") */}
        {movingPhase === 'packing' && (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
            <div className="w-full max-w-[340px] glass-popup-3d p-6 text-center space-y-3 pop-3d">
              <div className="w-16 h-16 rounded-2xl bg-lime-100 text-[#4D7C0F] mx-auto flex items-center justify-center">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="text-base font-extrabold text-[#111827]">
                Pindahan...
              </h3>
              <p className="text-xs text-slate-600">
                Lagi beresin kardus barang menuju <strong>{movingTargetTitle}</strong>...
              </p>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-lime-400 to-green-500 w-full animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {/* Celebratory Confetti Overlay right after moving */}
        {movingPhase === 'confetti' && (
          <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden flex justify-center">
            <div className="w-full max-w-[420px] relative">
              {['🎉', '✨', '🎊', '💚', '🏡', '✨', '🎉', '🎊'].map((emoji, i) => (
                <span
                  key={i}
                  className="absolute text-xl animate-bounce"
                  style={{
                    left: `${10 + i * 11}%`,
                    top: `${14 + (i % 3) * 8}%`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* PART 2: MAIN SCROLLABLE CONTENT ONLY (flex: 1, min-height: 0, overflow-y: auto, pb-0) */}
        <main className="flex-1 min-h-0 overflow-y-auto soft-scroll pb-0">
          {activeTab === 'kosan' && (
            <div className={movingPhase === 'confetti' ? 'bubble-in pb-4' : 'pb-4'}>
              <KosanTab
                state={state}
                storyNotifCount={storyNotifCount}
                challengeNotifCount={challengeNotifCount}
                challengeReadyToClaim={challengeReadyToClaim}
                onOpenTutorial={handleOpenTutorialFromKosan}
                onOpenCerita={handleOpenCeritaFromKosan}
                onOpenTantangan={handleOpenTantanganFromKosan}
                onSleep={handleSleep}
                onEatFridge={handleEatFridge}
                onBuyWarung={handleBuyWarung}
                onChargePhone={handleChargePhone}
                onPetCat={handlePetCat}
                onInspectDoor={handleInspectDoor}
                onInspectWindow={handleInspectWindow}
                onInspectFridgeNote={handleInspectFridgeNote}
                onOpenShop={() => {
                  setActiveTab('hp');
                  setActiveHpApp('toko');
                }}
                onOpenUpgrade={() => {
                  setActiveTab('hp');
                  setActiveHpApp('upgrade');
                }}
                onPayKosQuick={handlePayKosQuick}
              />
            </div>
          )}

          {activeTab === 'kerja' && (
            <KerjaTab
              state={state}
              onJobComplete={handleJobComplete}
              onPayExpense={handlePayExpense}
              onBanOjol={handleBanOjol}
              onClientBlocked={handleClientBlocked}
              onAdvanceWorkTime={handleAdvanceWorkTime}
              onHornSound={() => sfx.horn(state.soundEnabled)}
            />
          )}

          {activeTab === 'chat' && (
            <ChatTab
              state={state}
              activeContact={activeChatContact}
              onSelectContact={(cid) => {
                setActiveChatContact(cid);
                if (cid) {
                  setState((prev) =>
                    prev
                      ? {
                          ...prev,
                          unreadCounts: { ...prev.unreadCounts, [cid]: 0 },
                        }
                      : prev
                  );
                }
              }}
              onChooseReply={handleChooseReply}
            />
          )}

          {activeTab === 'sosmed' && (
            <SosmedTab
              state={state}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
            />
          )}

          {activeTab === 'hp' && (
            <HpTab
              state={state}
              activeApp={activeHpApp}
              onChangeApp={setActiveHpApp}
              onBuyDecor={handleBuyDecor}
              onUpgradeHousing={handleUpgradeHousing}
              onRenamePlayer={handleRenamePlayer}
              onSwitchAccount={handleResetAll}
              onOpenOwnerMenu={() => {
                if (isTrueOwner(state)) {
                  setConfirmReleaseOwner(false);
                  setShowOwnerMenu(true);
                }
              }}
              onOpenOwnerVerify={() => {
                if (!isTrueOwner(state) && state.playerName.trim().toLowerCase() === 'faiz') {
                  setOwnerVerifyCode('');
                  setOwnerVerifyError(null);
                  setShowOwnerVerify(true);
                }
              }}
            />
          )}
        </main>

        {/* PART 3: BOTTOM NAVIGATION BAR OUTSIDE MAIN (flex-shrink: 0, compact 62px, ALWAYS VISIBLE) */}
        <nav className="shrink-0 h-[62px] relative z-[100] bg-white border-t border-slate-200/80 rounded-t-[18px] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] px-2 flex items-center overflow-visible">
          {[
            { id: 'kosan' as TabId, label: 'Kosan', Icon: Home },
            { id: 'kerja' as TabId, label: 'Kerja', Icon: Briefcase },
            {
              id: 'chat' as TabId,
              label: 'Chat',
              Icon: MessageSquare,
              badge: totalUnread,
            },
            { id: 'sosmed' as TabId, label: 'Sosmed', Icon: Sparkles },
            { id: 'hp' as TabId, label: 'HP', Icon: Smartphone },
          ].map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sfx.click(state.soundEnabled);
                  setActiveTab(id);
                  if (id !== 'chat') setActiveChatContact(null);
                  if (id !== 'hp') setActiveHpApp('home');
                }}
                className={`relative flex-1 h-full flex flex-col items-center justify-center gap-[3px] overflow-visible cursor-pointer transition-colors ${
                  active
                    ? 'text-[#365314]'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {active && (
                  <span className="absolute top-0 w-7 h-[3px] rounded-full bg-[#65A30D]" />
                )}
                <span
                  className={`px-3 py-0.5 rounded-full transition-colors ${
                    active ? 'bg-lime-100' : 'bg-transparent'
                  }`}
                >
                  <Icon
                    className={`w-[19px] h-[19px] ${
                      active ? 'stroke-[2.4]' : 'stroke-[1.9]'
                    }`}
                  />
                </span>
                <span
                  className={`text-[10px] leading-[12px] whitespace-nowrap overflow-visible ${
                    active ? 'font-extrabold' : 'font-semibold'
                  }`}
                >
                  {label}
                </span>
                {badge && badge > 0 ? (
                  <span className="absolute top-1 right-[20%] min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border border-white">
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* INTERACTIVE STEP-BY-STEP TUTORIAL & HELP MODAL */}
        {showHelp && (() => {
          const steps = [
            {
              icon: '🏠',
              title: '1. Jelajahi Rumah & Kamar 3D',
              body: 'Ketuk langsung kasur buat tidur & pulihin energi, kulkas buat makan stok, meja kerja buat cas HP, pintu buat jajan di Warung Depan, atau elus Kucing Oren biar overthinking turun.',
            },
            {
              icon: '🛵',
              title: '2. Kerja, Antar Makanan & Naik Pangkat',
              body: 'Pilih Ngojek (Penumpang atau Antar Makanan dengan antre resto!), Studio Freelance Desain/Edit 3 tahap, Warung, Barista, Kasir, atau Kurir. Makin sering kerja, pangkat naik & gajimu berlipat!',
            },
            {
              icon: '💬',
              title: '3. Cerita Kosan, Hadiah & Tantangan',
              body: 'Kalau ada angka notif di tombol Cerita atau Tantangan di Tab Kosan, ketuk aja buat baca cerita seru berhadiah uang gratis, ketemu Pengagum Rahasia, atau klaim hadiah tantangan! Tombol Tutorial juga selalu ada di sana.',
            },
            {
              icon: '🏡',
              title: '4. Sewa Bulanan & Rumah Tanpa Tamat',
              body: 'Sewa kos ditagih per bulan (tiap 30 hari). Kumpulin saldo buat upgrade kamar di menu HP sampai punya Rumah Impian 2 Lantai—dan game terus berjalan tanpa episode tamat!',
            },
          ];
          const cur = steps[tutorialStep] || steps[0];
          const finishTutorial = () => {
            lastPopupClosedAtRef.current = Date.now();
            setShowHelp(false);
            setState((prev) =>
              prev && !prev.tutorialDone ? { ...prev, tutorialDone: true } : prev
            );
          };

          return (
            <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
              <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-4 pop-3d">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4D7C0F]">
                    Tutorial Kos Mawar ({tutorialStep + 1}/{steps.length})
                  </span>
                  <button
                    type="button"
                    onClick={finishTutorial}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-lime-50/80 border border-lime-200 rounded-2xl p-4 text-center space-y-2">
                  <div className="text-4xl leading-none">{cur.icon}</div>
                  <h3 className="text-sm font-extrabold text-[#111827]">
                    {cur.title}
                  </h3>
                  <p className="text-xs text-[#374151] leading-relaxed">
                    {cur.body}
                  </p>
                </div>

                {/* Progress dots */}
                <div className="flex justify-center gap-1.5">
                  {steps.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTutorialStep(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        tutorialStep === idx ? 'w-6 bg-[#65A30D]' : 'w-2 bg-slate-300'
                      }`}
                      aria-label={`Langkah ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {tutorialStep > 0 ? (
                    <button
                      type="button"
                      onClick={() => setTutorialStep((s) => Math.max(0, s - 1))}
                      className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                    >
                      ← Sebelumnya
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishTutorial}
                      className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                    >
                      Lewati
                    </button>
                  )}

                  {tutorialStep < steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setTutorialStep((s) => Math.min(steps.length - 1, s + 1))
                      }
                      className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                    >
                      Lanjut →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishTutorial}
                      className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                    >
                      Mulai Main! 🚀
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* SETTINGS MODAL */}
        {showSettings && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-4">
            <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-4 pop-3d">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#111827]">
                  Pengaturan
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between bg-white/80 border border-slate-200 rounded-xl p-3.5">
                <span className="text-xs font-bold text-[#111827]">
                  Efek Suara Game
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) =>
                      prev
                        ? { ...prev, soundEnabled: !prev.soundEnabled }
                        : prev
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    state.soundEnabled
                      ? 'bg-lime-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {state.soundEnabled ? 'Aktif' : 'Mati'}
                </button>
              </div>

              {!confirmResetStep ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetStep(true)}
                  className="w-full h-11 btn-3d-red text-xs font-extrabold cursor-pointer"
                >
                  Reset & Mulai Ulang
                </button>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 space-y-2.5">
                  <p className="text-xs font-bold text-rose-800 text-center">
                    Yakin mau hapus semua progress?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(false)}
                      className="h-10 btn-3d-gray text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="h-10 btn-3d-red text-xs font-extrabold cursor-pointer"
                    >
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* UJIAN MINGGU 3, 6, 9 MODAL */}
        {activeUjianWeek && (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
            <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-3.5 pop-3d">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
                Situasi Mendadak
              </span>
              <h3 className="text-base font-extrabold text-[#111827]">
                {UJIAN_SCENARIOS[activeUjianWeek].title}
              </h3>
              <p className="text-xs text-[#374151] leading-relaxed">
                {UJIAN_SCENARIOS[activeUjianWeek].story}
              </p>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleUjianChoice(true)}
                  className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                >
                  {UJIAN_SCENARIOS[activeUjianWeek].optA}
                  {UJIAN_SCENARIOS[activeUjianWeek].cost > 0
                    ? isFreeBuyActive(state)
                      ? ' (GRATIS 👑)'
                      : ` (${formatRupiah(UJIAN_SCENARIOS[activeUjianWeek].cost)})`
                    : ''}
                </button>
                <button
                  type="button"
                  onClick={() => handleUjianChoice(false)}
                  className="w-full h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  {UJIAN_SCENARIOS[activeUjianWeek].optB}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HIDDEN OWNER MENU (Only reachable by true device-locked owner via 1.5s photo hold) */}
        {showOwnerMenu && isTrueOwner(state) && (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
            <div className="w-full max-w-[380px] glass-popup-3d p-5 space-y-3.5 pop-3d">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#111827]">
                    Owner Menu
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Terkunci ke HP ini ({state.fxSlot})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOwnerMenu(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.money(state.soundEnabled);
                    setState((prev) => {
                      if (!prev) return prev;
                      return {
                        ...prev,
                        fxUnlimited: true,
                        money: OWNER_UNLIMITED_AMOUNT,
                        bankHistory: addBankTx(
                          prev.bankHistory,
                          'Aktifkan Saldo Unlimited Owner',
                          OWNER_UNLIMITED_AMOUNT,
                          prev.minuteOfDay,
                          prev.day
                        ),
                      };
                    });
                    showToast('Duit jadi Rp 999.999.999 (Unlimited Aktif)!');
                  }}
                  className="w-full h-11 btn-3d-yellow text-xs font-extrabold cursor-pointer"
                >
                  Duit Jadi 999.999.999 {state.fxUnlimited ? '(AKTIF)' : ''}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.success(state.soundEnabled);
                    const nextVal = !state.fxFreeBuy;
                    setState((prev) =>
                      prev ? { ...prev, fxFreeBuy: nextVal } : prev
                    );
                    showToast(
                      nextVal
                        ? 'Belanja Gratis ON! Semua barang & upgrade gratis!'
                        : 'Belanja Gratis OFF.'
                    );
                  }}
                  className={`w-full h-11 text-xs font-extrabold cursor-pointer ${
                    state.fxFreeBuy ? 'btn-3d-green' : 'btn-3d-gray'
                  }`}
                >
                  Belanja Gratis: {state.fxFreeBuy ? 'ON' : 'OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.success(state.soundEnabled);
                    setState((prev) => {
                      if (!prev) return prev;
                      const neighbors = { ...prev.neighbors };
                      (['sebelah', 'warung', 'depan'] as const).forEach((id) => {
                        neighbors[id] = { ...neighbors[id], nameUnlocked: true };
                      });
                      return {
                        ...prev,
                        allLevelsUnlocked: true,
                        baristaUnlocked: true,
                        neighbors,
                      };
                    });
                    showToast('Semua level hunian, kerja Barista & nama terbuka!');
                  }}
                  className="w-full h-11 btn-3d-blue text-xs font-extrabold cursor-pointer"
                >
                  Buka Semua Level {state.allLevelsUnlocked ? '(AKTIF)' : ''}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.click(state.soundEnabled);
                    setState((prev) =>
                      prev ? enforceOwnerMoney(advanceMinutes(prev, 24 * 60)) : prev
                    );
                    showToast('Skip Hari +1 berhasil!');
                  }}
                  className="w-full h-11 btn-3d-gray text-xs font-extrabold cursor-pointer"
                >
                  Skip Hari +1
                </button>

                {!confirmReleaseOwner ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReleaseOwner(true)}
                    className="w-full h-11 btn-3d-red text-xs font-extrabold cursor-pointer"
                  >
                    Lepas Lock Owner
                  </button>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2">
                    <p className="text-[11px] font-bold text-rose-800 text-center">
                      Lepas lock owner dari HP ini? Slot owner akan terbuka lagi.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReleaseOwner(false)}
                        className="h-9 btn-3d-gray text-xs font-bold cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleReleaseOwnerLock}
                        className="h-9 btn-3d-red text-xs font-extrabold cursor-pointer"
                      >
                        Ya, Lepas
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowOwnerMenu(false)}
                  className="w-full h-10 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HIDDEN OWNER CODE VERIFICATION (Only via 1.5s avatar hold if playerName === faiz & not yet active) */}
        {showOwnerVerify && !isTrueOwner(state) && (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = tryVerifyAndActivateOwner(state, ownerVerifyCode);
                if (!res.ok) {
                  sfx.alert(state.soundEnabled);
                  setOwnerVerifyError('Kode salah, coba lagi atau klik Batal.');
                  return;
                }
                sfx.success(state.soundEnabled);
                setState(res.state);
                setShowOwnerVerify(false);
                setOwnerVerifyCode('');
                setOwnerVerifyError(null);
                showToast('Mode Owner aktif! Saldo unlimited Rp 999.999.999 & Belanja Gratis ON!');
              }}
              className="w-full max-w-[360px] glass-popup-3d p-5 space-y-3.5 pop-3d"
            >
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#111827]">
                  Verifikasi Owner
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Masukkan Kode Owner untuk mengaktifkan saldo unlimited &amp; belanja gratis di akun {state.playerName}.
                </p>
              </div>
              <input
                type="password"
                value={ownerVerifyCode}
                onChange={(e) => {
                  setOwnerVerifyCode(e.target.value);
                  if (ownerVerifyError) setOwnerVerifyError(null);
                }}
                placeholder="Masukkan kode owner..."
                autoFocus
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-[#111827] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              {ownerVerifyError && (
                <p className="text-xs font-bold text-rose-600">{ownerVerifyError}</p>
              )}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowOwnerVerify(false)}
                  className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                >
                  Aktifkan
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PUTRI KOS STORY POPUP (Tab Kosan only) */}
        {activeTab === 'kosan' && activeStory && (
          <StoryPopupModal
            state={state}
            chapter={activeStory}
            onChoose={handleStoryChoice}
          />
        )}

        {/* 5-STAGE SECRET ADMIRER POPUP (Tab Kosan only, Opposite Gender) */}
        {activeTab === 'kosan' && activeSecretAdmirer && !activeStory && (
          <SecretAdmirerPopup
            state={state}
            chapter={activeSecretAdmirer}
            onCompleteChoice={handleSecretAdmirerChoice}
          />
        )}

        {/* KOSAN NEW CHALLENGE POPUP (Tab Kosan only) */}
        {activeTab === 'kosan' &&
          showChallengeOffer &&
          !activeStory &&
          !activeSecretAdmirer && (
            <ChallengeOfferPopup
              def={getChallengeDef(state.kosanChallenge.currentId)}
              progress={
                state.kosanChallenge.currentId === 'bayar_kos'
                  ? Math.min(500000, Math.max(0, state.money))
                  : state.kosanChallenge.progress
              }
              alreadyAccepted={Boolean(state.kosanChallenge.accepted)}
              onAccept={handleAcceptChallenge}
              onLater={handleSnoozeChallenge}
            />
          )}

        {/* KOSAN CHALLENGE COMPLETE + CONFETTI POPUP (Tab Kosan only) */}
        {activeTab === 'kosan' && showChallengeComplete && (
          <ChallengeCompletePopup
            def={getChallengeDef(state.kosanChallenge.currentId)}
            onClaim={handleClaimChallengeReward}
          />
        )}

        {/* ROTATING NEIGHBOR RANDOM STORY POPUP (Tab Kosan only, 30s auto-dismiss) */}
        {activeTab === 'kosan' &&
          activeAditStory &&
          !activeStory &&
          !activeSecretAdmirer &&
          !showChallengeOffer &&
          !showChallengeComplete && (
            <AditRandomPopup
              state={state}
              story={activeAditStory}
              errorMsg={aditErrorMsg}
              onSelectChoice={handleAditRandomChoice}
              onAutoDismiss={handleAutoDismissAdit}
              onCloseAfterReward={() => {
                lastPopupClosedAtRef.current = Date.now();
                setActiveAditStory(null);
                setAditErrorMsg(null);
              }}
            />
          )}
      </div>
    </div>
  );
}
