import React, { useState } from 'react';
import { UtensilsCrossed, X } from 'lucide-react';
import { HOUSING_LEVELS, WARUNG_MENU } from '../data';
import {
  formatRupiah,
  formatTimeStr,
  getChallengeDef,
  getHousing,
  isFreeBuyActive,
} from '../engine';
import type { GameState, WarungItem } from '../types';
import { IsometricRoom3D, type RoomObjectId } from './IsometricRoom3D';
import { Warung3D } from './Warung3D';

interface KosanTabProps {
  state: GameState;
  onSleep: (hours: number) => void;
  onEatFridge: () => void;
  onBuyWarung: (item: WarungItem) => void;
  onChargePhone: () => void;
  onPetCat: () => string | null;
  onInspectDoor: () => string;
  onInspectWindow: () => string;
  onInspectFridgeNote: () => string | null;
  onOpenShop: () => void;
  onOpenUpgrade: () => void;
  onPayKosQuick: () => void;
}

type RoomDrawer = null | 'kasur' | 'kulkas' | 'warung' | 'meja' | 'pintu' | 'jendela';

export const KosanTab: React.FC<KosanTabProps> = ({
  state,
  onSleep,
  onEatFridge,
  onBuyWarung,
  onChargePhone,
  onPetCat,
  onInspectDoor,
  onInspectWindow,
  onInspectFridgeNote,
  onOpenShop,
  onOpenUpgrade,
  onPayKosQuick,
}) => {
  const [drawer, setDrawer] = useState<RoomDrawer>(null);
  const [roomLog, setRoomLog] = useState<string | null>(null);

  const housing = getHousing(state.housingLevel);
  const nextHousing = HOUSING_LEVELS.find((h) => h.level === state.housingLevel + 1);
  const warungClosed = state.warungClosedUntilDay > state.day;
  const doorLocked = state.doorLockedUntilMinute > state.minuteOfDay;
  const isTanggalTua = state.tanggalTuaStartDay > 0;
  const freeBuy = isFreeBuyActive(state);
  const kc = state.kosanChallenge;
  const challengeDef = getChallengeDef(kc.currentId);
  const displayProgress =
    kc.currentId === 'bayar_kos' && !kc.completedReadyToClaim
      ? Math.min(challengeDef.target, Math.max(0, state.money))
      : kc.progress;
  const challengePct = Math.min(100, Math.round((displayProgress / challengeDef.target) * 100));

  const handlePet = () => {
    const noteMsg = onPetCat();
    if (noteMsg) {
      setRoomLog(noteMsg);
    } else {
      setRoomLog('Kucing oren ngedengkur pelan sambil guling-guling di karpet.');
    }
  };

  const handleSelect3DObject = (obj: RoomObjectId) => {
    if (obj === 'kucing') {
      handlePet();
      return;
    }
    if (obj === 'kasur') {
      setDrawer('kasur');
      return;
    }
    if (obj === 'meja') {
      setDrawer('meja');
      return;
    }
    if (obj === 'kulkas') {
      const note = onInspectFridgeNote();
      if (note) setRoomLog(note);
      setDrawer('kulkas');
      return;
    }
    if (obj === 'pintu') {
      if (doorLocked) {
        setRoomLog(
          `Pintu kamar digembok Ibu Kos sampai jam ${formatTimeStr(state.doorLockedUntilMinute)} karena telat bayar sewa.`
        );
        setDrawer(null);
        return;
      }
      const msg = onInspectDoor();
      setRoomLog(msg);
      setDrawer('pintu');
      return;
    }
    if (obj === 'jendela') {
      const msg = onInspectWindow();
      setRoomLog(msg);
      setDrawer('jendela');
    }
  };

  return (
    <div className="p-4 space-y-3.5 page-enter-3d">
      {/* 3D Glass Header Card */}
      <div className="glass-card-3d p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-wider text-[#4D7C0F] uppercase truncate">
            {housing.title}
          </p>
          <h2 className="text-base title-3d mt-0.5 truncate">
            {housing.placeName}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Ketuk benda di kamar untuk interaksi
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[11px] text-slate-500 block">Sewa mingguan</span>
          <span className="text-sm font-extrabold text-[#111827] tabular-nums">
            {freeBuy ? 'GRATIS 👑' : `${formatRupiah(state.currentWeeklyRent)}/mg`}
          </span>
        </div>
      </div>

      {/* Sticky Accepted Challenge Mini-Banner above 3D Room */}
      {kc.accepted && !kc.completedReadyToClaim && (
        <div className="glass-card-3d border-lime-300 px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#111827] truncate">
              {challengeDef.icon} {challengeDef.title}:{' '}
              <span className="text-[#4D7C0F] tabular-nums">
                {challengeDef.unitLabel === 'Rp'
                  ? `${formatRupiah(displayProgress)} / ${formatRupiah(challengeDef.target)}`
                  : `${displayProgress} / ${challengeDef.target} ${challengeDef.unitLabel}`}
              </span>
            </p>
            {kc.currentId === 'bayar_kos' && (state.money >= 500000 || freeBuy) && (
              <button
                type="button"
                onClick={onPayKosQuick}
                className="px-2.5 py-1 btn-3d-green text-[11px] font-extrabold shrink-0 cursor-pointer"
              >
                {freeBuy ? 'Gratis 👑' : 'Bayar Kos'}
              </button>
            )}
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-lime-400 to-green-500 transition-all duration-300"
              style={{ width: `${challengePct}%` }}
            />
          </div>
        </div>
      )}

      {/* 3D Isometric Cozy Room with elevated shadow */}
      <div className="rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
        <IsometricRoom3D state={state} onSelectObject={handleSelect3DObject} />
      </div>

      {/* Bottom-Sheet / Inline Panel BELOW room */}
      {drawer === 'kasur' && (
        <div className="glass-card-3d p-4 space-y-3 pop-3d">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111827]">Kasur Kamar</h3>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#374151]">
            Pilih rebahan bentar atau tidur penuh sampai besok pagi jam 06:00.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSleep(2);
                setDrawer(null);
              }}
              className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
            >
              Rebahan 2 Jam
            </button>
            <button
              type="button"
              onClick={() => {
                onSleep(8);
                setDrawer(null);
              }}
              className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
            >
              Tidur Sampai Pagi
            </button>
          </div>
        </div>
      )}

      {drawer === 'kulkas' && (
        <div className="glass-card-3d p-4 space-y-3 pop-3d">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111827]">Isi Kulkas</h3>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {state.fridgeFoodCount > 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-[#374151]">
                Masih ada <span className="font-bold">{state.fridgeFoodCount} porsi</span> makanan siap santap di kulkas.
              </p>
              <button
                type="button"
                onClick={() => {
                  onEatFridge();
                  setDrawer(null);
                }}
                className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Hangatkan & Makan Sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[#374151]">
                Kulkas kosong nih. Kamu bisa jalan keluar ke Warung Depan buat makan hangat.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDrawer('warung')}
                  className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                >
                  Ke Warung Depan →
                </button>
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  Belanja Stok di HP
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {drawer === 'meja' && (
        <div className="glass-card-3d p-4 space-y-3 pop-3d">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111827]">Meja Kerja & Charger</h3>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#374151]">
            Baterai HP sekarang {state.battery}%. Colok charger di meja biar aman seharian.
          </p>
          <button
            type="button"
            onClick={() => {
              onChargePhone();
              setDrawer(null);
            }}
            className="w-full h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
          >
            Cas HP Sampai Penuh
          </button>
        </div>
      )}

      {drawer === 'pintu' && (
        <div className="glass-card-3d p-4 space-y-3 pop-3d">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111827]">Pintu Keluar Kos</h3>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#374151]">
            Mau keluar ke Teras & Warung 24 Jam di depan gang?
          </p>
          <button
            type="button"
            onClick={() => setDrawer('warung')}
            className="w-full h-11 btn-3d-green text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Jalan ke Warung Depan</span>
          </button>
        </div>
      )}

      {drawer === 'jendela' && (
        <div className="glass-card-3d p-4 space-y-2 pop-3d">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111827]">Luar Jendela</h3>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#374151] leading-relaxed">
            Angin masuk pelan bikin gorden berkibar. Cahaya luar berubah ngikutin jam di kosan.
          </p>
        </div>
      )}

      {drawer === 'warung' && (
        <div className="glass-card-3d p-4 space-y-4 pop-3d">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#111827]">Warung Depan 24 Jam</h3>
              <p className="text-[11px] text-slate-500">
                {isTanggalTua
                  ? 'Mode Tanggal Tua aktif: hemat dulu dengan Mie Instan!'
                  : 'Pesan makanan hangat di konter depan'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Warung3D
            mode="buy"
            closedUntilDay={state.warungClosedUntilDay}
            currentDay={state.day}
          />

          {warungClosed ? (
            <div className="bg-amber-50 rounded-2xl p-3.5 text-xs text-amber-900 space-y-2">
              <p className="font-bold">Warung lagi tutup sementara</p>
              <p>
                Penjaga warung lagi sakit dan istirahat sampai Hari ke-{state.warungClosedUntilDay}. Kamu bisa beli stok kulkas di Toko Kos HP.
              </p>
              <button
                type="button"
                onClick={onOpenShop}
                className="px-3 py-2 btn-3d-yellow text-xs font-extrabold cursor-pointer"
              >
                Buka Toko Kos di HP
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {WARUNG_MENU.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onBuyWarung(item);
                    setDrawer(null);
                  }}
                  className="w-full text-left py-2.5 px-2 hover:bg-lime-50/70 rounded-xl flex items-center justify-between gap-3 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#111827] tabular-nums shrink-0">
                    {freeBuy ? 'GRATIS 👑' : formatRupiah(item.price)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Cat Bar with clear mt-3 (12px) spacing from 3D room */}
      <div className="mt-3 glass-card-3d px-4 py-2.5 flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#374151] truncate">
          {state.catAwayUntilDay > state.day
            ? '🐈 Kucing Kos lagi dibawa pulang sebentar oleh pemiliknya...'
            : '🐈 Kucing Kos lagi santai di karpet kamar'}
        </p>
        {state.catAwayUntilDay <= state.day && (
          <button
            type="button"
            onClick={handlePet}
            className="px-3.5 py-1.5 btn-3d-yellow text-xs font-extrabold shrink-0 cursor-pointer"
          >
            Elus
          </button>
        )}
      </div>

      {/* Subtle Room Event Feedback */}
      {roomLog && (
        <div className="glass-card-3d bg-lime-50/90 px-4 py-3 text-xs text-[#374151] leading-relaxed flex items-start justify-between gap-2 bubble-in">
          <span>{roomLog}</span>
          <button
            type="button"
            onClick={() => setRoomLog(null)}
            className="text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Small Upgrade Banner when room can be upgraded */}
      {nextHousing && (
        <div className="glass-card-3d px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-600 leading-snug">
            {state.housingLevel === 1
              ? 'Kamar kamu masih kecil. Upgrade ke Kosan Premium biar lebih gede?'
              : `Pengen pindah ke ${nextHousing.placeName.split(' (')[0]} yang lebih lega?`}
          </p>
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="px-3.5 py-1.5 btn-3d-green text-xs font-extrabold shrink-0 cursor-pointer"
          >
            Lihat
          </button>
        </div>
      )}
    </div>
  );
};
