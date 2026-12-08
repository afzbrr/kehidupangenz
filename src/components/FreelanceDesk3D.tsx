import React, { useRef, useState } from 'react';
import { formatRupiah } from '../engine';

interface FreelanceDesk3DProps {
  flPhase: 'typing' | 'offer' | 'rejected' | 'work' | 'paid';
  flType: 'desain' | 'ketik' | 'edit';
  flPay: number;
  flNegoUsed: boolean;
  flClientNote: string;
  palette: { name: string; target: string[]; swatches: string[] };
  selectedColors: string[];
  onToggleColor: (hex: string) => void;
  ketikTarget: string;
  ketikInput: string;
  ketikTimer: number;
  onChangeKetik: (val: string) => void;
  onSubmitKetikLate: () => void;
  spottedDiffs: number[];
  onSpotDiff: (idx: number) => void;
  onAcceptOffer: () => void;
  onNegoOffer: () => void;
  onRejectOffer: () => void;
  onRetrySearch: () => void;
  onExit: () => void;
}

export const FreelanceDesk3D: React.FC<FreelanceDesk3DProps> = ({
  flPhase,
  flType,
  flPay,
  flNegoUsed,
  flClientNote,
  palette,
  selectedColors,
  onToggleColor,
  ketikTarget,
  ketikInput,
  ketikTimer,
  onChangeKetik,
  onSubmitKetikLate,
  spottedDiffs,
  onSpotDiff,
  onAcceptOffer,
  onNegoOffer,
  onRejectOffer,
  onRetrySearch,
  onExit,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isKetikFocused, setIsKetikFocused] = useState(false);

  const isKetikWorking = flPhase === 'work' && flType === 'ketik';

  const handleKetikFocus = () => {
    setIsKetikFocused(true);
    setTimeout(() => {
      inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  };

  return (
    <div className={`space-y-4 ${isKetikWorking ? 'pb-[300px]' : ''}`}>
      {/* 3D Desk Environment Header + Isometric Desk Artwork */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#F8EFE2] to-[#EBD8BC] p-4 shadow-[0_14px_30px_rgba(120,85,45,0.16)] space-y-3">
        {/* Monitor 3D Frame with Photoshop Studio Workspace INSIDE */}
        <div className="relative mx-auto bg-slate-900 rounded-2xl p-2.5 shadow-[0_14px_26px_rgba(15,23,42,0.28)] border-b-[6px] border-slate-700">
          {/* Monitor Top Bar (Photoshop-style) */}
          <div className="flex items-center justify-between bg-slate-800 rounded-t-xl px-3 py-1.5 text-[10px] text-slate-300 font-semibold">
            <span>StudioPro CC · {flType.toUpperCase()}</span>
            <span className="text-lime-400">
              {flPhase === 'work'
                ? 'Project Aktif'
                : flPhase === 'paid'
                  ? 'Selesai'
                  : 'Standby'}
            </span>
          </div>

          {/* Monitor Inner Screen (compacts during mobile keyboard focus) */}
          <div
            className={`bg-[#1E2430] rounded-b-xl p-3 flex gap-2.5 text-white transition-all ${
              isKetikWorking && isKetikFocused ? 'min-h-[112px]' : 'min-h-[196px]'
            }`}
          >
            {/* Mini Photoshop Left Toolbar */}
            <div className="w-7 bg-slate-800/90 rounded-lg py-2 flex flex-col items-center gap-2 text-[11px] text-slate-400 shrink-0">
              <span>↖</span>
              <span>🖌️</span>
              <span>𝐓</span>
              <span>◻</span>
              <span>🎨</span>
            </div>

            {/* Active Workspace INSIDE Monitor */}
            <div className="flex-1 flex flex-col justify-center">
              {(flPhase === 'typing' || flPhase === 'offer') && (
                <div className="text-center space-y-2 py-4">
                  <p className="text-xs font-bold text-slate-200">
                    Kanvas Siap Dipakai
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Cek HP di atas meja buat baca chat klien & deal harga dulu.
                  </p>
                </div>
              )}

              {flPhase === 'rejected' && (
                <div className="text-center space-y-3 py-4">
                  <p className="text-xs text-slate-300">
                    Project dilewati. Klien cari freelancer lain.
                  </p>
                  <button
                    type="button"
                    onClick={onRetrySearch}
                    className="px-4 py-2 btn-3d-green text-xs font-extrabold cursor-pointer"
                  >
                    Cari Klien Lain
                  </button>
                </div>
              )}

              {/* Task 1: DESAIN inside Photoshop monitor */}
              {flPhase === 'work' && flType === 'desain' && (
                <div className="space-y-2.5 bubble-in">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-200">
                      Layer Palette: {palette.name}
                    </span>
                    <div className="flex gap-1">
                      {palette.target.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded border border-white/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {palette.swatches.map((hex) => {
                      const active = selectedColors.includes(hex);
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onToggleColor(hex)}
                          className={`h-11 rounded-xl border-2 transition cursor-pointer ${
                            active
                              ? 'border-white scale-95 ring-2 ring-[#84CC16]'
                              : 'border-white/20'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Swatch ${hex}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Task 2: KETIK target preview inside monitor */}
              {isKetikWorking && (
                <div className="space-y-2 bubble-in">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-200">
                      Copy Editor (Ketik persis kalimat di bawah)
                    </span>
                    <span className="font-extrabold text-rose-400 tabular-nums">
                      {ketikTimer}d
                    </span>
                  </div>
                  <div className="bg-slate-800 rounded-xl p-2.5 text-xs font-semibold text-lime-300 select-none leading-relaxed">
                    {ketikTarget}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Progress:{' '}
                    <span className="text-white font-bold">
                      {ketikInput.length}/{ketikTarget.length}
                    </span>{' '}
                    huruf
                  </p>
                </div>
              )}

              {/* Task 3: EDIT inside Photoshop monitor */}
              {flPhase === 'work' && flType === 'edit' && (
                <div className="space-y-2 bubble-in">
                  <p className="text-[11px] font-bold text-slate-200">
                    Retouch Poster ({spottedDiffs.length}/3 diperbaiki):
                  </p>
                  <div className="bg-white text-slate-900 rounded-xl p-3 space-y-2.5 shadow-inner">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSpotDiff(1)}
                        className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                          spottedDiffs.includes(1)
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-50 text-rose-600 -rotate-3'
                        }`}
                      >
                        {spottedDiffs.includes(1) ? '✓ Logo Lurus' : '🏷️ Logo Miring'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSpotDiff(2)}
                        className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                          spottedDiffs.includes(2)
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-50 text-rose-600'
                        }`}
                      >
                        {spottedDiffs.includes(2) ? '✓ 28 Feb' : '📅 31 Feb'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpotDiff(0)}
                      className={`w-full py-2 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                        spottedDiffs.includes(0)
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {spottedDiffs.includes(0)
                        ? '✓ Harga Promo Normal'
                        : 'DISKON 199% GRATIS ONGKIR!!'}
                    </button>
                  </div>
                </div>
              )}

              {flPhase === 'paid' && (
                <div className="text-center space-y-2.5 py-2 bubble-in">
                  <p className="text-xs font-extrabold text-lime-300">
                    Invoice Lunas +{formatRupiah(flPay)}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Transfer M-Banking dari klien udah masuk rekeningmu.
                  </p>
                  <button
                    type="button"
                    onClick={onExit}
                    className="px-5 py-2 btn-3d-green text-xs font-extrabold cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hide decorative desk objects while mobile keyboard is focused on ketik */}
        {!(isKetikWorking && isKetikFocused) && (
          <>
            {/* Monitor Stand */}
            <div className="mx-auto w-14 h-3 bg-slate-600 rounded-b-lg -mt-3 shadow-sm" />

            {/* Desk Surface: 3D Keyboard + Steaming Coffee + 3D Side Phone with Client Chat */}
            <div className="grid grid-cols-12 gap-2.5 items-end pt-1">
              {/* Steaming 3D Coffee Mug */}
              <div className="col-span-3 flex flex-col items-center">
                <div className="relative flex gap-1 mb-0.5">
                  <span className="w-1 h-3 rounded-full bg-white/80 anim-steam" />
                  <span
                    className="w-1 h-3.5 rounded-full bg-white/80 anim-steam"
                    style={{ animationDelay: '0.6s' }}
                  />
                </div>
                <div className="w-10 h-8 rounded-b-xl rounded-t-sm bg-gradient-to-b from-amber-700 to-amber-900 border-t-4 border-[#3E2723] shadow-md relative">
                  <div className="absolute -right-2 top-1.5 w-2.5 h-4 rounded-r-full border-2 border-amber-800" />
                </div>
              </div>

              {/* 3D Keyboard */}
              <div className="col-span-5 bg-slate-800 rounded-xl p-1.5 shadow-[0_4px_0_#334155]">
                <div className="grid grid-cols-6 gap-0.5">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-2 rounded-[2px] bg-slate-600" />
                  ))}
                </div>
              </div>

              {/* 3D Side Phone Status Badge */}
              <div className="col-span-4 bg-slate-900 rounded-2xl p-2 text-white shadow-[0_4px_0_#334155] text-center">
                <p className="text-[9px] text-lime-300 font-bold uppercase">HP Meja</p>
                <p className="text-[10px] font-semibold truncate">
                  {flPhase === 'typing'
                    ? 'mengetik...'
                    : flPhase === 'offer'
                      ? 'Chat Klien!'
                      : 'Tersambung'}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sticky Bottom Input + [Kirim] Bar for Ketik (NEVER fixed, stays right above mobile keyboard) */}
      {isKetikWorking && (
        <div className="sticky bottom-0 z-20 bg-white border border-slate-200 rounded-2xl p-3 shadow-[0_-4px_20px_rgba(15,23,42,0.12)] space-y-2">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={ketikInput}
              onFocus={handleKetikFocus}
              onBlur={() => setIsKetikFocused(false)}
              onChange={(e) => onChangeKetik(e.target.value)}
              placeholder="Ketik kalimat di atas..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-lime-500 focus:bg-white"
            />
            <button
              type="button"
              onClick={onSubmitKetikLate}
              className="h-11 px-4 btn-3d-green text-xs font-extrabold shrink-0 cursor-pointer"
            >
              Kirim
            </button>
          </div>
          {ketikTimer <= 0 && (
            <p className="text-[11px] font-bold text-amber-700 text-center">
              Waktu habis! Tekan Kirim untuk menyerahkan draft sekarang.
            </p>
          )}
        </div>
      )}

      {/* Live Client Chat on Side Phone (Offer & Nego) */}
      {(flPhase === 'typing' || flPhase === 'offer') && (
        <div className="glass-card-3d p-4 space-y-3 bubble-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#111827]">
              Chat Klien di HP Meja
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              {flPhase === 'typing' ? 'sedang mengetik...' : 'Online'}
            </span>
          </div>

          {flPhase === 'typing' ? (
            <div className="inline-flex items-center gap-1 bg-slate-100 px-3.5 py-2.5 rounded-2xl">
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dot-typing" />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-100 rounded-2xl rounded-tl-xs p-3 text-xs text-[#111827] leading-relaxed">
                Halo kak! Lagi butuh cepat buat project{' '}
                <span className="font-bold uppercase">{flType}</span>. Rate{' '}
                <span className="font-bold text-emerald-700">
                  {formatRupiah(flPay)}
                </span>
                , mau ambil?
              </div>
              {flClientNote && (
                <div className="bg-sky-50 rounded-xl p-2.5 text-xs text-sky-900">
                  {flClientNote}
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={onAcceptOffer}
                  className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
                >
                  Terima
                </button>
                <button
                  type="button"
                  disabled={flNegoUsed}
                  onClick={onNegoOffer}
                  className="h-11 btn-3d-yellow text-xs font-extrabold cursor-pointer"
                >
                  Nego 200k
                </button>
                <button
                  type="button"
                  onClick={onRejectOffer}
                  className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  Tolak
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
