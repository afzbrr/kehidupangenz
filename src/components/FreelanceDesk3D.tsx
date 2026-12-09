import React from 'react';
import { formatRupiah } from '../engine';

export type FreelanceLayoutOption = 'Minimalis Clean' | 'Bold Neon Promo' | 'Estetik Hangat';
export type FreelanceGradeOption = 'Warm Cozy' | 'Neon Pop' | 'Crisp Daylight';
export type FreelanceExportOption = 'IG Story 9:16' | 'Feed Poster 4:5' | 'Banner Web 16:9';

interface FreelanceDesk3DProps {
  flPhase: 'typing' | 'offer' | 'rejected' | 'work' | 'paid';
  flType: 'desain' | 'edit';
  flPay: number;
  flNegoUsed: boolean;
  flClientNote: string;
  // Desain 3-step props
  designStep: 1 | 2 | 3;
  palette: { name: string; target: string[]; swatches: string[] };
  selectedColors: string[];
  onToggleColor: (hex: string) => void;
  designTargetLayout: FreelanceLayoutOption;
  selectedLayout: FreelanceLayoutOption | null;
  onSelectLayout: (layout: FreelanceLayoutOption) => void;
  designTargetStickers: string[];
  selectedStickers: string[];
  onToggleSticker: (sticker: string) => void;
  // Edit 3-step props
  editStep: 1 | 2 | 3;
  editTargetGrade: FreelanceGradeOption;
  selectedGrade: FreelanceGradeOption | null;
  onSelectGrade: (grade: FreelanceGradeOption) => void;
  spottedDiffs: number[];
  onSpotDiff: (idx: number) => void;
  editTargetExport: FreelanceExportOption;
  onSelectExport: (exp: FreelanceExportOption) => void;
  workHint: string | null;
  // Shared offer & actions
  onAcceptOffer: () => void;
  onNegoOffer: () => void;
  onRejectOffer: () => void;
  onRetrySearch: () => void;
  onExit: () => void;
}

const STICKER_POOL = ['Gratis Ongkir', 'Best Seller', 'Limited Edition', 'Promo Gajian'];
const LAYOUT_OPTIONS: FreelanceLayoutOption[] = [
  'Minimalis Clean',
  'Bold Neon Promo',
  'Estetik Hangat',
];
const GRADE_OPTIONS: FreelanceGradeOption[] = ['Warm Cozy', 'Neon Pop', 'Crisp Daylight'];
const EXPORT_OPTIONS: FreelanceExportOption[] = [
  'IG Story 9:16',
  'Feed Poster 4:5',
  'Banner Web 16:9',
];

export const FreelanceDesk3D: React.FC<FreelanceDesk3DProps> = ({
  flPhase,
  flType,
  flPay,
  flNegoUsed,
  flClientNote,
  designStep,
  palette,
  selectedColors,
  onToggleColor,
  designTargetLayout,
  selectedLayout,
  onSelectLayout,
  designTargetStickers,
  selectedStickers,
  onToggleSticker,
  editStep,
  editTargetGrade,
  selectedGrade,
  onSelectGrade,
  spottedDiffs,
  onSpotDiff,
  editTargetExport,
  onSelectExport,
  workHint,
  onAcceptOffer,
  onNegoOffer,
  onRejectOffer,
  onRetrySearch,
  onExit,
}) => {
  const activeStep = flType === 'desain' ? designStep : editStep;
  const activeGradeFilter =
    selectedGrade === 'Warm Cozy'
      ? 'sepia-[0.22] saturate-125 brightness-105'
      : selectedGrade === 'Neon Pop'
        ? 'contrast-125 saturate-150'
        : selectedGrade === 'Crisp Daylight'
          ? 'brightness-110 contrast-105'
          : '';

  return (
    <div className="space-y-4">
      {/* 3D Desk Environment Header + Isometric Desk Artwork */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#F8EFE2] to-[#EBD8BC] p-4 shadow-[0_14px_30px_rgba(120,85,45,0.16)] space-y-3">
        {/* Monitor 3D Frame with Creative Studio Workspace INSIDE */}
        <div className="relative mx-auto bg-slate-900 rounded-2xl p-2.5 shadow-[0_14px_26px_rgba(15,23,42,0.28)] border-b-[6px] border-slate-700">
          {/* Monitor Top Bar */}
          <div className="flex items-center justify-between bg-slate-800 rounded-t-xl px-3 py-1.5 text-[10px] text-slate-300 font-semibold">
            <span>StudioPro CC · {flType.toUpperCase()}</span>
            <span className="text-lime-400">
              {flPhase === 'work'
                ? `Tahap ${activeStep}/3`
                : flPhase === 'paid'
                  ? 'Selesai'
                  : 'Standby'}
            </span>
          </div>

          {/* Monitor Inner Screen */}
          <div className="bg-[#1E2430] rounded-b-xl p-3 flex gap-2.5 text-white min-h-[220px]">
            {/* Mini Creative Left Toolbar */}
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
                    Kanvas {flType === 'desain' ? 'Desain Grafis' : 'Editing & Retouch'} Siap
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Cek HP di atas meja buat baca brief klien & deal harga dulu.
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

              {/* TASK: DESAIN (3 INTERACTIVE STAGES) */}
              {flPhase === 'work' && flType === 'desain' && (
                <div className="space-y-2.5 bubble-in">
                  {designStep === 1 && (
                    <>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-200">
                          1. Pilih 3 Warna: {palette.name}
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
                      {/* Live mini poster moodboard preview */}
                      <div className="h-7 rounded-lg bg-slate-800 p-1 flex items-center gap-1.5">
                        <span className="text-[9px] text-slate-400 px-1">Preview:</span>
                        {selectedColors.map((hex) => (
                          <span
                            key={hex}
                            className="flex-1 h-full rounded"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {palette.swatches.map((hex) => {
                          const active = selectedColors.includes(hex);
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => onToggleColor(hex)}
                              className={`h-10 rounded-xl border-2 transition cursor-pointer ${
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
                    </>
                  )}

                  {designStep === 2 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-lime-300">
                        2. Pilih Layout Sesuai Brief: "{designTargetLayout}"
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {LAYOUT_OPTIONS.map((layout) => {
                          const picked = selectedLayout === layout;
                          return (
                            <button
                              key={layout}
                              type="button"
                              onClick={() => onSelectLayout(layout)}
                              className={`rounded-xl p-2 text-center space-y-1.5 border transition cursor-pointer ${
                                picked
                                  ? 'bg-lime-500/20 border-lime-400'
                                  : 'bg-slate-800 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              <div className="h-11 rounded-lg bg-slate-900 p-1 flex flex-col justify-between">
                                {layout === 'Minimalis Clean' && (
                                  <>
                                    <div className="h-2 w-3/4 mx-auto rounded bg-slate-300" />
                                    <div className="h-4 w-full rounded bg-slate-700" />
                                  </>
                                )}
                                {layout === 'Bold Neon Promo' && (
                                  <>
                                    <div className="h-3 w-full rounded bg-lime-400" />
                                    <div className="h-3 w-2/3 rounded bg-pink-500" />
                                  </>
                                )}
                                {layout === 'Estetik Hangat' && (
                                  <>
                                    <div className="h-4 w-4 mx-auto rounded-full bg-amber-300" />
                                    <div className="h-2 w-4/5 mx-auto rounded bg-amber-100" />
                                  </>
                                )}
                              </div>
                              <span className="block text-[10px] font-bold text-slate-200 leading-tight">
                                {layout}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {designStep === 3 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-lime-300">
                        3. Tempel 2 Stiker Wajib: {designTargetStickers.join(' + ')}
                      </p>
                      <div className="bg-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-slate-300">
                          Poster {selectedLayout || designTargetLayout}
                        </span>
                        <div className="flex gap-1">
                          {selectedStickers.map((st) => (
                            <span
                              key={st}
                              className="px-1.5 py-0.5 rounded bg-lime-400 text-slate-900 text-[9px] font-extrabold"
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {STICKER_POOL.map((st) => {
                          const active = selectedStickers.includes(st);
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onToggleSticker(st)}
                              className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                                active
                                  ? 'bg-lime-500 text-slate-950 border-white'
                                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {active ? `✓ ${st}` : `+ ${st}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TASK: EDIT (3 INTERACTIVE STAGES) */}
              {flPhase === 'work' && flType === 'edit' && (
                <div className="space-y-2.5 bubble-in">
                  {editStep === 1 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-lime-300">
                        1. Color Grading Foto: "{editTargetGrade}"
                      </p>
                      <div
                        className={`rounded-xl bg-gradient-to-r from-amber-200 via-sky-200 to-rose-200 text-slate-900 p-2.5 text-center transition ${activeGradeFilter}`}
                      >
                        <p className="text-[11px] font-extrabold">☕ Promo Kopi Akhir Bulan</p>
                        <p className="text-[9px] text-slate-700">Live Preview Tone Foto</p>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {GRADE_OPTIONS.map((grade) => (
                          <button
                            key={grade}
                            type="button"
                            onClick={() => onSelectGrade(grade)}
                            className={`py-2 px-1.5 rounded-xl text-[10px] font-bold border transition cursor-pointer ${
                              selectedGrade === grade
                                ? 'bg-lime-500 text-slate-950 border-white'
                                : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {grade}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {editStep === 2 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-200">
                        2. Retouch 3 Error Poster ({spottedDiffs.length}/3 diperbaiki):
                      </p>
                      <div className="bg-white text-slate-900 rounded-xl p-2.5 space-y-2 shadow-inner">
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
                          className={`w-full py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer ${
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

                  {editStep === 3 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-lime-300">
                        3. Export Format Akhir: "{editTargetExport}"
                      </p>
                      <div className="space-y-1.5">
                        {EXPORT_OPTIONS.map((exp) => (
                          <button
                            key={exp}
                            type="button"
                            onClick={() => onSelectExport(exp)}
                            className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-lime-500 hover:text-slate-950 border border-slate-700 text-[11px] font-bold text-left flex items-center justify-between transition cursor-pointer"
                          >
                            <span>Render {exp}</span>
                            <span>↗</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {workHint && flPhase === 'work' && (
                <p className="text-[10px] font-bold text-amber-300 mt-2">{workHint}</p>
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

        {/* Monitor Stand */}
        <div className="mx-auto w-14 h-3 bg-slate-600 rounded-b-lg -mt-3 shadow-sm" />

        {/* Desk Surface: Pen Tablet + Steaming Coffee + 3D Side Phone with Client Chat */}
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

          {/* 3D Pen Tablet / Studio Pad */}
          <div className="col-span-5 bg-slate-800 rounded-xl p-2 shadow-[0_4px_0_#334155] flex items-center justify-between gap-2">
            <div className="flex-1 h-5 rounded-md bg-slate-700 border border-slate-600" />
            <div className="w-1.5 h-6 rounded-full bg-lime-400 rotate-12" />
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
      </div>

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
                <span className="font-bold uppercase">
                  {flType === 'desain' ? 'DESAIN POSTER 3 TAHAP' : 'EDIT & RETOUCH FOTO'}
                </span>
                . Rate{' '}
                <span className="font-bold text-emerald-700">{formatRupiah(flPay)}</span>,
                mau ambil?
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
                  Nego Fee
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
