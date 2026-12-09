import React from 'react';
import {
  Battery,
  HelpCircle,
  Lock,
  Settings,
  Signal,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  formatRupiah,
  formatTimeStr,
  getDayName,
  getMonthNumber,
  getReputationLabel,
  getTimePeriod,
  getWeekNumber,
} from '../engine';
import type { GameState } from '../types';

interface TopStatusBarProps {
  state: GameState;
  onToggleSound: () => void;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  onLockPhone: () => void;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  state,
  onToggleSound,
  onOpenHelp,
  onOpenSettings,
  onLockPhone,
}) => {
  const timeStr = formatTimeStr(state.minuteOfDay);
  const period = getTimePeriod(state.minuteOfDay);
  const dayName = getDayName(state.day);
  const week = getWeekNumber(state.day);
  const month = getMonthNumber(state.day);
  const reputation = getReputationLabel(state);

  return (
    <header className="shrink-0 z-30 glass-header-3d px-3.5 pt-2.5 pb-2 space-y-2">
      {/* Row 1: Time + Day + Utility Buttons */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#111827] truncate">
            <span className="tabular-nums">{timeStr}</span>
            <span className="text-slate-400">·</span>
            <span>HARI {state.day} ({dayName})</span>
          </div>
          <p className="text-[10px] font-bold text-slate-500">
            Bulan {month} · Minggu {week} · {period} · Reputasi{' '}
            <span
              className={
                reputation === 'Baik'
                  ? 'text-emerald-700'
                  : reputation === 'Pelit'
                    ? 'text-rose-600'
                    : reputation === 'Cuek'
                      ? 'text-amber-700'
                      : 'text-slate-700'
              }
            >
              {reputation}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onLockPhone}
            title="Layar Kunci HP"
            className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-xs flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            title={state.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
            className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-xs flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            {state.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            title="Cara Main"
            className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-xs flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            title="Pengaturan"
            className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-xs flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2: Compact Horizontally Scrollable 3D Glass Stat Strip */}
      <div className="flex items-center gap-2 overflow-x-auto soft-scroll pb-0.5">
        <div className="coin-badge-3d rounded-xl px-2.5 py-1 flex items-center gap-1.5 shrink-0">
          <span className="text-xs leading-none">🪙</span>
          <span className="text-xs font-extrabold text-[#111827] tabular-nums">
            {formatRupiah(state.money)}
          </span>
        </div>

        <div className="bg-white/85 border border-white rounded-xl px-2.5 py-1 flex items-center gap-1 text-[11px] font-bold text-[#111827] shadow-xs shrink-0">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span className="tabular-nums">{state.energy}%</span>
        </div>

        <div className="bg-white/85 border border-white rounded-xl px-2.5 py-1 flex items-center gap-1 text-[11px] font-bold text-[#111827] shadow-xs shrink-0">
          <Signal className="w-3.5 h-3.5 text-emerald-600" />
          <span className="tabular-nums">{state.quota}%</span>
        </div>

        <div
          className={`bg-white/85 border border-white rounded-xl px-2.5 py-1 flex items-center gap-1 text-[11px] font-bold shadow-xs shrink-0 ${
            state.battery <= 20 ? 'text-rose-600' : 'text-[#111827]'
          }`}
        >
          <Battery className="w-3.5 h-3.5 text-sky-600" />
          <span className="tabular-nums">{state.battery}%</span>
        </div>
      </div>
    </header>
  );
};
