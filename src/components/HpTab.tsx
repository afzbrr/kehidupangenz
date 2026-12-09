import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  CreditCard,
  Pencil,
  ShoppingBag,
} from 'lucide-react';
import { CAST_NEIGHBORS, DECOR_ITEMS, HOUSING_LEVELS } from '../data';
import {
  formatRupiah,
  getContactDisplayName,
  getHousing,
  getMonthNumber,
  getNeighborBadge,
  getReputationLabel,
  getWeekNumber,
  isFreeBuyActive,
  isTrueOwner,
} from '../engine';
import type { CastCharacterId, GameState, HpAppId } from '../types';
import { Avatar, CastAvatar } from './Avatar';
import { IsometricRoom3D } from './IsometricRoom3D';

interface HpTabProps {
  state: GameState;
  activeApp: HpAppId;
  onChangeApp: (app: HpAppId) => void;
  onBuyDecor: (itemId: string) => void;
  onUpgradeHousing: () => void;
  onRenamePlayer: (newName: string) => void;
  onSwitchAccount: () => void;
  onOpenOwnerMenu: () => void;
  onOpenOwnerVerify: () => void;
}

export const HpTab: React.FC<HpTabProps> = ({
  state,
  activeApp,
  onChangeApp,
  onBuyDecor,
  onUpgradeHousing,
  onRenamePlayer,
  onSwitchAccount,
  onOpenOwnerMenu,
  onOpenOwnerVerify,
}) => {
  const [compareView, setCompareView] = useState<'side' | 'now' | 'next'>('side');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [draftName, setDraftName] = useState(state.playerName);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);

  const housing = getHousing(state.housingLevel);
  const week = getWeekNumber(state.day);
  const month = getMonthNumber(state.day);
  const reputation = getReputationLabel(state);
  const freeBuy = isFreeBuyActive(state);
  const partner = state.activePartnerId
    ? state.neighbors[state.activePartnerId]
    : null;

  const startPhotoHold = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      if (isTrueOwner(state)) {
        onOpenOwnerMenu();
      } else if (state.playerName.trim().toLowerCase() === 'faiz') {
        onOpenOwnerVerify();
      }
    }, 1500);
  };

  const cancelPhotoHold = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  // --- SUB-APP: TOKO KOS ---
  if (activeApp === 'toko') {
    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeApp('home')}
            className="w-9 h-9 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base title-3d">🛍️ Toko Kos</h2>
            <p className="text-[11px] text-slate-600">
              Beli perabot & stok kulkas langsung ke kamarmu
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {DECOR_ITEMS.map((item) => {
            const owned =
              item.id !== 'kulkas_mini' && state.ownedDecor.includes(item.id);
            return (
              <div
                key={item.id}
                className="glass-card-3d p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{item.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#111827] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
                {owned ? (
                  <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-[11px] font-bold text-slate-500 shrink-0">
                    Terpasang
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuyDecor(item.id)}
                    className="px-3.5 py-2 btn-3d-green text-xs font-extrabold tabular-nums shrink-0 cursor-pointer"
                  >
                    {freeBuy ? 'Ambil Gratis 👑' : formatRupiah(item.price)}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- SUB-APP: UPGRADE HUNIAN (WITH LIVE 3D VISUAL COMPARISON) ---
  if (activeApp === 'upgrade') {
    const nextLevel = HOUSING_LEVELS.find(
      (h) => h.level === state.housingLevel + 1
    );
    const hasEnoughMoney = nextLevel
      ? freeBuy || state.money >= nextLevel.upgradeCost
      : false;
    const meetsDayRequirement = nextLevel
      ? freeBuy || Boolean(state.allLevelsUnlocked) || state.day >= nextLevel.minDay
      : false;
    const shortfall =
      nextLevel && !freeBuy ? Math.max(0, nextLevel.upgradeCost - state.money) : 0;

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeApp('home')}
            className="w-9 h-9 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base title-3d">🏢 Upgrade Hunian</h2>
            <p className="text-[11px] text-slate-600">
              Lihat perbandingan 3D kamar sekarang vs kamar tujuan
            </p>
          </div>
        </div>

        {/* Visual 3D Comparison Panel */}
        {nextLevel ? (
          <div className="glass-card-3d p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#111827]">
                Perbandingan Kamar 3D
              </span>
              <div className="flex bg-slate-100 rounded-lg p-0.5 text-[11px] font-bold">
                {[
                  { id: 'side' as const, label: 'Bandingkan' },
                  { id: 'now' as const, label: `Lv.${state.housingLevel}` },
                  { id: 'next' as const, label: `Lv.${nextLevel.level}` },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCompareView(opt.id)}
                    className={`px-2 py-1 rounded-md cursor-pointer transition ${
                      compareView === opt.id
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {compareView === 'side' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold text-slate-500 uppercase text-center">
                    Sekarang (Lv.{state.housingLevel})
                  </p>
                  <IsometricRoom3D
                    state={state}
                    levelOverride={state.housingLevel}
                    previewMode
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold text-emerald-700 uppercase text-center">
                    Tujuan (Lv.{nextLevel.level})
                  </p>
                  <IsometricRoom3D
                    state={state}
                    levelOverride={nextLevel.level}
                    previewMode
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-center text-[#111827]">
                  {compareView === 'now'
                    ? `Kamar Sekarang: ${housing.placeName}`
                    : `Kamar Tujuan: ${nextLevel.placeName}`}
                </p>
                <IsometricRoom3D
                  state={state}
                  levelOverride={
                    compareView === 'now' ? state.housingLevel : nextLevel.level
                  }
                  previewMode
                />
              </div>
            )}

            <div className="bg-lime-50/90 border border-lime-200 rounded-xl p-3 space-y-1">
              <p className="text-[11px] font-extrabold text-[#365314]">
                Yang berubah di Level {nextLevel.level}:
              </p>
              <p className="text-xs text-[#374151] leading-relaxed">
                {nextLevel.changesSummary}
              </p>
              <p className="text-[11px] text-slate-600 pt-0.5">
                Sewa bulanan baru:{' '}
                <span className="font-bold text-[#111827]">
                  {freeBuy ? 'GRATIS 👑' : `${formatRupiah(nextLevel.monthlyRent)}/bln`}
                </span>{' '}
                · Bonus tidur +{nextLevel.energyBonusOnSleep} energi
              </p>
            </div>

            <div className="text-xs text-slate-600 flex items-center justify-between px-1">
              <span>
                Duit kamu:{' '}
                <strong className="text-[#111827] tabular-nums">
                  {formatRupiah(state.money)}
                </strong>
              </span>
              {shortfall > 0 && (
                <span className="text-rose-600 font-bold tabular-nums">
                  Kurang {formatRupiah(shortfall)}
                </span>
              )}
            </div>

            {!meetsDayRequirement ? (
              <button
                type="button"
                disabled
                className="w-full h-11 rounded-2xl bg-slate-200 text-slate-500 text-xs font-extrabold cursor-not-allowed"
              >
                Tersedia mulai Hari ke-{nextLevel.minDay} (Sekarang Hari {state.day})
              </button>
            ) : !hasEnoughMoney ? (
              <button
                type="button"
                disabled
                className="w-full h-11 rounded-2xl bg-slate-200 text-slate-500 text-xs font-extrabold cursor-not-allowed"
              >
                Kurang duit, kerja dulu yuk!
              </button>
            ) : (
              <button
                type="button"
                onClick={onUpgradeHousing}
                className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Upgrade ke {nextLevel.placeName.split(' (')[0]} -{' '}
                {freeBuy ? 'GRATIS 👑' : formatRupiah(nextLevel.upgradeCost)}
              </button>
            )}
          </div>
        ) : (
          <div className="glass-card-3d bg-emerald-50/90 border-emerald-200 p-4 text-center space-y-1">
            <p className="text-sm font-extrabold text-emerald-900">
              🎉 Hunian Sudah Maksimal (Level 5)!
            </p>
            <p className="text-xs text-emerald-700">
              Kamu sudah menempati Rumah Impian 2 Lantai yang megah.
            </p>
          </div>
        )}

        {/* Roadmap of all 5 housing tiers */}
        <div className="space-y-2.5">
          {HOUSING_LEVELS.map((lvl) => {
            const isCurrent = lvl.level === state.housingLevel;
            const unlocked = lvl.level < state.housingLevel;

            return (
              <div
                key={lvl.level}
                className={`glass-card-3d p-3.5 space-y-1.5 ${
                  isCurrent ? 'ring-2 ring-lime-500/40' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#4D7C0F]">
                      {lvl.title}
                    </p>
                    <p className="text-sm font-extrabold text-[#111827]">
                      {lvl.placeName}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0">
                    {freeBuy && lvl.monthlyRent > 0
                      ? 'GRATIS 👑'
                      : `${formatRupiah(lvl.monthlyRent)}/bln`}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lvl.description}
                </p>
                <div className="flex items-center justify-between pt-0.5 text-[11px]">
                  <span className="text-slate-400">
                    {lvl.upgradeCost > 0
                      ? `Biaya pindah ${
                          freeBuy ? 'GRATIS' : formatRupiah(lvl.upgradeCost)
                        } · Min Hari ${lvl.minDay}`
                      : 'Kamar Awal'}
                  </span>
                  {isCurrent && (
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      Sekarang
                    </span>
                  )}
                  {unlocked && (
                    <span className="font-bold text-slate-400">Terlewati</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- SUB-APP: M-BANKING ---
  if (activeApp === 'mbanking') {
    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeApp('home')}
            className="w-9 h-9 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base title-3d">💳 M-Banking Gen Z</h2>
            <p className="text-[11px] text-slate-600">Mutasi rekening kamu</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 space-y-1 shadow-[0_12px_28px_rgba(15,23,42,0.3)]">
          <span className="text-[11px] text-slate-300">Saldo Aktif</span>
          <p className="text-2xl font-extrabold text-lime-400 tabular-nums">
            {formatRupiah(state.money)}
          </p>
        </div>

        <div className="glass-card-3d divide-y divide-slate-100 overflow-hidden">
          {state.bankHistory.map((tx) => (
            <div
              key={tx.id}
              className="px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111827] truncate">
                  {tx.title}
                </p>
                <p className="text-[10px] text-slate-400">
                  Hari {tx.day} · {tx.timeStr}
                </p>
              </div>
              <span
                className={`text-xs font-extrabold tabular-nums shrink-0 ${
                  tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {tx.amount >= 0 ? '+' : ''}
                {formatRupiah(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- SUB-APP: CATATAN & KEJADIAN DI KOS ---
  if (activeApp === 'catatan') {
    const sourceLabel = (s: string) => {
      if (s === 'twist') return 'Kejutan Kos';
      if (s === 'tantangan') return 'Kejadian Harian';
      return 'Misteri Kos';
    };

    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeApp('home')}
            className="w-9 h-9 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base title-3d">📔 Catatan & Kejadian di Kos</h2>
            <p className="text-[11px] text-slate-600">
              Riwayat diary dari Hari 1 sampai Hari {state.day}
            </p>
          </div>
        </div>

        <div className="glass-card-3d p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-[#111827]">
              🎯 Tantangan yang Sudah Selesai
            </p>
            <span className="text-[11px] font-bold text-[#4D7C0F]">
              {state.completedChallengeHistory.length} selesai
            </span>
          </div>
          {state.completedChallengeHistory.length === 0 ? (
            <p className="text-xs text-slate-500">
              Belum ada tantangan selesai. Cek popup tantangan di Tab Kosan!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto soft-scroll">
              {state.completedChallengeHistory.map((item, idx) => (
                <div
                  key={`${item.id}_${idx}`}
                  className="py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-[#111827]">
                    Hari {item.day}: {item.title} - Selesai ✓
                  </span>
                  <span className="text-[11px] font-extrabold text-emerald-700 tabular-nums shrink-0">
                    +{formatRupiah(item.rewardMoney)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {state.mysteryNotes.length === 0 ? (
          <div className="glass-card-3d p-6 text-center text-xs text-slate-500">
            Belum ada catatan. Ketuk benda di kamar atau jalani hari di kos!
          </div>
        ) : (
          <div className="space-y-2.5">
            {state.mysteryNotes.map((note, idx) => (
              <div
                key={`${note.day}_${note.title}_${idx}`}
                className="glass-card-3d p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4D7C0F] bg-lime-50 px-2 py-0.5 rounded-md">
                    Hari {note.day} · {sourceLabel(note.source)}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-[#111827]">
                  {note.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {note.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- SUB-APP: JEJAK PERANTAUAN (ENDLESS) ---
  if (activeApp === 'peta') {
    const dayInMonth = ((state.day - 1) % 30) + 1;
    const pctMonth = Math.min(100, Math.round((dayInMonth / 30) * 100));
    const displayWeeks = Math.max(12, Math.ceil(week / 3) * 3);
    return (
      <div className="p-4 space-y-4 page-enter-3d">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeApp('home')}
            className="w-9 h-9 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base title-3d">📅 Jejak Perantauan</h2>
            <p className="text-[11px] text-slate-600">
              Bulan {month} · Minggu {week} · Hari ke-{state.day} (Tanpa Batas!)
            </p>
          </div>
        </div>

        <div className="glass-card-3d p-4 space-y-2.5">
          <div className="flex justify-between text-xs font-bold text-[#111827]">
            <span>Siklus Sewa Bulan ke-{month}</span>
            <span className="tabular-nums">Hari {dayInMonth}/30</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-lime-400 to-green-500 transition-all"
              style={{ width: `${pctMonth}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            Kisahmu berjalan terus tanpa tamat! Bayar sewa tiap akhir bulan (hari ke-30, 60, 90...), naik pangkat kerja, dan kumpulin hunian impianmu.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: displayWeeks }).map((_, i) => {
            const w = i + 1;
            const passed = w < week;
            const current = w === week;
            return (
              <div
                key={w}
                className={`rounded-2xl border p-2.5 text-center text-xs shadow-xs ${
                  current
                    ? 'bg-lime-50 border-lime-400 font-extrabold text-[#111827]'
                    : passed
                      ? 'bg-emerald-50 border-emerald-200 font-bold text-emerald-800'
                      : 'bg-white/80 border-white text-slate-400'
                }`}
              >
                Minggu {w}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- HP HOME SCREEN ---
  return (
    <div className="p-4 space-y-4 page-enter-3d">
      {/* Clean Player Profile Card (no crown, no visible badge; 1.5s hold on photo for true owner) */}
      <div className="glass-card-3d p-4 flex items-center gap-3.5">
        <div
          onPointerDown={startPhotoHold}
          onPointerUp={cancelPhotoHold}
          onPointerLeave={cancelPhotoHold}
          onPointerCancel={cancelPhotoHold}
          onContextMenu={(e) => e.preventDefault()}
          className="select-none touch-none rounded-full"
        >
          <Avatar state={state} contactId="player" size="lg" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#111827] truncate">
              {state.playerName}
            </h2>
            <button
              type="button"
              onClick={() => {
                setDraftName(state.playerName);
                setConfirmDeleteAccount(false);
                setShowEditProfile(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-600 inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit Profil</span>
            </button>
          </div>
          <p className="text-xs text-slate-600 truncate">
            Tinggal di {housing.placeName}
          </p>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">
            Hari ke-{state.day} · Reputasi:{' '}
            <span className="font-bold text-[#111827]">{reputation}</span>
          </p>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[3px] flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = draftName.trim();
              if (!clean) return;
              onRenamePlayer(clean);
              setShowEditProfile(false);
            }}
            className="w-full max-w-[360px] glass-popup-3d p-5 space-y-3.5 pop-3d"
          >
            <h3 className="text-base font-extrabold text-[#111827]">
              Edit Profil
            </h3>
            <div className="space-y-1.5">
              <label
                htmlFor="edit-player-name"
                className="block text-xs font-bold text-slate-600"
              >
                Nama Panggilan Baru
              </label>
              <input
                ref={renameInputRef}
                id="edit-player-name"
                type="text"
                maxLength={18}
                value={draftName}
                onFocus={() =>
                  setTimeout(() => {
                    renameInputRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }, 300)
                }
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-[#111827] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowEditProfile(false);
                  setConfirmDeleteAccount(false);
                }}
                className="h-10 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Simpan
              </button>
            </div>

            <div className="border-t border-slate-200/80 pt-3">
              {!confirmDeleteAccount ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAccount(true)}
                  className="w-full h-10 btn-3d-red text-xs font-extrabold cursor-pointer"
                >
                  Hapus Akun / Ganti Akun
                </button>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2">
                  <p className="text-[11px] font-bold text-rose-800 text-center">
                    Hapus akun sekarang &amp; kembali ke Layar Kenalan?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAccount(false)}
                      className="h-9 btn-3d-gray text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditProfile(false);
                        setConfirmDeleteAccount(false);
                        onSwitchAccount();
                      }}
                      className="h-9 btn-3d-red text-xs font-extrabold cursor-pointer"
                    >
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Relationship Status Card */}
      <div className="glass-card-3d p-3.5 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-500">Status</span>
        <span
          className={`text-xs font-extrabold ${
            partner || state.secretAdmirer?.revealed ? 'text-pink-600' : 'text-[#111827]'
          }`}
        >
          {partner
            ? `${partner.secretName} - Pacar`
            : state.secretAdmirer?.revealed
              ? `${CAST_NEIGHBORS[state.secretAdmirer.admirerCharId].name} - Pengagum Rahasia`
              : 'Jomblo - Belum ada yang deket'}
        </span>
      </div>

      {/* HP App Launcher Grid */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChangeApp('toko')}
          className="glass-card-3d glass-card-hover p-4 text-left space-y-1.5 cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5 text-[#4D7C0F]" />
          <p className="text-sm font-extrabold text-[#111827]">🛍️ Toko Kos</p>
          <p className="text-[11px] text-slate-500">Beli barang & stok</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeApp('upgrade')}
          className="glass-card-3d glass-card-hover p-4 text-left space-y-1.5 cursor-pointer"
        >
          <Building2 className="w-5 h-5 text-sky-600" />
          <p className="text-sm font-extrabold text-[#111827]">🏢 Upgrade Kos</p>
          <p className="text-[11px] text-slate-500">Level {state.housingLevel}/5</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeApp('mbanking')}
          className="glass-card-3d glass-card-hover p-4 text-left space-y-1.5 cursor-pointer"
        >
          <CreditCard className="w-5 h-5 text-emerald-600" />
          <p className="text-sm font-extrabold text-[#111827]">💳 M-Banking</p>
          <p className="text-[11px] text-slate-500">Mutasi transaksi</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeApp('catatan')}
          className="glass-card-3d glass-card-hover p-4 text-left space-y-1.5 cursor-pointer"
        >
          <BookOpen className="w-5 h-5 text-amber-600" />
          <p className="text-sm font-extrabold text-[#111827]">📔 Catatan Kos</p>
          <p className="text-[11px] text-slate-500">{state.mysteryNotes.length} kejadian</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeApp('peta')}
          className="col-span-2 glass-card-3d glass-card-hover p-3.5 text-left flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <CalendarDays className="w-5 h-5 text-pink-600" />
            <div>
              <p className="text-sm font-extrabold text-[#111827]">📅 Jejak Perantauan</p>
              <p className="text-[11px] text-slate-500">
                Bulan {month} · Minggu {week} (Mode Endless)
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-pink-600 tabular-nums">
            Hari ke-{state.day}
          </span>
        </button>
      </div>

      {/* Neighbor Status List (All 6 Cast Neighbors + Warung Depan) */}
      <div className="glass-card-3d p-4 space-y-3">
        <p className="text-xs font-extrabold text-[#111827]">
          Tetangga &amp; Orang Sekitar
        </p>
        <div className="space-y-3">
          {(['adit', 'saka', 'dito', 'naya', 'rara', 'kirana'] as CastCharacterId[]).map(
            (cid) => {
              const meta = CAST_NEIGHBORS[cid];
              const isAdmirerRevealed =
                Boolean(state.secretAdmirer?.revealed) &&
                state.secretAdmirer?.admirerCharId === cid;
              const isAditMoved =
                cid === 'adit' && Boolean(state.neighbors.sebelah?.movedOut);
              const closenessVal =
                state.characterCloseness?.[cid] ??
                (cid === 'adit'
                  ? state.neighbors.sebelah?.closeness ?? 0
                  : cid === 'dito'
                    ? state.neighbors.depan?.closeness ?? 0
                    : 0);
              const badge = isAditMoved
                ? 'Udah pindah'
                : isAdmirerRevealed
                  ? 'Pengagum Rahasia'
                  : closenessVal >= 35
                    ? 'Akrab'
                    : closenessVal >= 12
                      ? 'Sering ngobrol'
                      : 'Tetangga Kos';

              return (
                <div key={cid} className="flex items-center gap-3">
                  <CastAvatar
                    charId={cid}
                    gender={meta.gender}
                    emoji={meta.emoji}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {meta.name} - {meta.room}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 ${
                          isAdmirerRevealed
                            ? 'bg-pink-100 text-pink-600'
                            : isAditMoved
                              ? 'bg-slate-100 text-slate-400'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {isAditMoved ? 'Sudah pindah dari kos' : meta.personality}
                    </p>
                  </div>
                </div>
              );
            }
          )}

          {(() => {
            const w = state.neighbors.warung;
            const badge = getNeighborBadge(w);
            const title = getContactDisplayName(state, 'warung');
            const sub = w.movedOut
              ? 'Sudah pindah dari warung'
              : w.nameUnlocked
                ? w.personality
                : w.defaultSub;
            return (
              <div className="flex items-center gap-3 pt-1 border-t border-slate-100">
                <Avatar state={state} contactId="warung" size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#111827] truncate">
                      {title}
                    </p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 bg-slate-100 text-slate-600">
                      {badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {sub}
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <p className="text-center text-[11px] font-semibold text-emerald-700 py-2 select-none">
        ● Tersimpan otomatis
      </p>
    </div>
  );
};
