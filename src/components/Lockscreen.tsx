import React from 'react';
import { Bell, Lock, Smartphone } from 'lucide-react';
import { formatRupiah, formatTimeStr, getDayName } from '../engine';
import type { GameState, LockNotif } from '../types';

interface LockscreenProps {
  state: GameState;
  onUnlock: (notif?: LockNotif) => void;
}

export const Lockscreen: React.FC<LockscreenProps> = ({ state, onUnlock }) => {
  const timeStr = formatTimeStr(state.minuteOfDay);
  const dayName = getDayName(state.day);

  return (
    <div className="flex flex-col justify-between flex-1 h-full w-full bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white px-5 py-6 select-none overflow-y-auto soft-scroll">
      <div className="flex items-center justify-between text-xs text-slate-300 font-medium shrink-0">
        <span>Gen Z 4G</span>
        <span>Baterai {state.battery}%</span>
      </div>

      <div className="mt-4 text-center space-y-2 pop-3d shrink-0">
        <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-lime-300 font-semibold">
          <Lock className="w-3.5 h-3.5" />
          <span>HP {state.playerName || 'Kamu'}</span>
        </div>
        <div className="text-6xl font-extrabold tracking-tight tabular-nums">
          {timeStr}
        </div>
        <p className="text-sm text-slate-300 font-medium">
          Hari ke-{state.day} · {dayName}
        </p>

        <div className="inline-flex items-center gap-2 mt-2 bg-slate-800/85 border border-white/20 rounded-2xl px-4 py-2 text-xs">
          <span className="text-slate-300">M-Banking:</span>
          <span className="font-bold text-lime-300 tabular-nums">
            {formatRupiah(state.money)}
          </span>
        </div>
      </div>

      <div className="my-5 space-y-2.5 flex-1 flex flex-col justify-center">
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400 font-semibold px-1">
          <Bell className="w-3.5 h-3.5" />
          <span>Notifikasi Masuk</span>
        </div>

        {state.lockNotifs.length === 0 ? (
          <div className="bg-slate-800/85 border border-white/15 rounded-2xl p-4 text-center text-xs text-slate-300">
            Belum ada notifikasi baru. Ketuk buka HP buat cek kosan & kerjaan.
          </div>
        ) : (
          state.lockNotifs.slice(0, 4).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onUnlock(n)}
              className="w-full text-left bg-slate-800/90 hover:bg-slate-800 active:scale-[0.99] border border-white/20 rounded-2xl p-3.5 transition cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                <span className="font-bold text-lime-300 uppercase tracking-wide">
                  {n.app}
                </span>
                <span className="tabular-nums">{n.timeStr}</span>
              </div>
              <p className="text-sm font-bold text-white leading-snug">{n.title}</p>
              <p className="text-xs text-slate-200 line-clamp-2 mt-0.5">{n.body}</p>
            </button>
          ))
        )}
      </div>

      <div className="space-y-2.5 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => onUnlock()}
          className="w-full h-12 btn-3d-green font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Ketuk untuk Buka HP</span>
        </button>
        <p className="text-center text-[11px] text-slate-400">
          Klik notifikasi di atas buat langsung buka aplikasinya
        </p>
      </div>
    </div>
  );
};
