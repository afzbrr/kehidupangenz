import React, { useEffect, useRef, useState } from 'react';
import {
  ensureDeviceOwnerStorage,
  getHousing,
  isDeviceOwnerClaimed,
  savePlayerIdentity,
  tryClaimDeviceOwner,
} from '../engine';
import type { GameState, Gender } from '../types';

interface OnboardingProps {
  onStart: (
    name: string,
    gender: Gender,
    fxFlag: boolean,
    fxSlot: string | null
  ) => void;
}

interface WelcomeBackProps {
  state: GameState;
  onContinue: () => void;
  onSwitchAccount: () => void;
}

const MiniKosMawar3D: React.FC = () => (
  <svg
    viewBox="0 0 220 175"
    className="w-28 h-24 mx-auto"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="kmRoof" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#DB2777" />
      </linearGradient>
      <linearGradient id="kmWallL" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="100%" stopColor="#FDE68A" />
      </linearGradient>
      <linearGradient id="kmWallR" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FEF3C7" />
        <stop offset="100%" stopColor="#FCD34D" />
      </linearGradient>
      <linearGradient id="kmGrass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#86EFAC" />
        <stop offset="100%" stopColor="#22C55E" />
      </linearGradient>
    </defs>

    <polygon
      points="110,162 204,116 110,72 16,116"
      fill="url(#kmGrass)"
      stroke="#16A34A"
      strokeWidth="1.5"
    />
    <polygon points="16,116 110,162 110,170 16,124" fill="#15803D" />
    <polygon points="204,116 110,162 110,170 204,124" fill="#166534" />

    <polygon
      points="40,115 110,148 110,82 40,49"
      fill="url(#kmWallL)"
      stroke="#F59E0B"
      strokeWidth="1"
    />
    <polygon
      points="110,148 180,115 180,49 110,82"
      fill="url(#kmWallR)"
      stroke="#D97706"
      strokeWidth="1"
    />

    <polygon
      points="110,18 190,52 110,88 30,52"
      fill="url(#kmRoof)"
      stroke="#9D174D"
      strokeWidth="1.2"
    />
    <polygon points="30,52 110,88 110,94 30,58" fill="#BE185D" />
    <polygon points="190,52 110,88 110,94 190,58" fill="#9D174D" />

    <polygon
      points="62,125 84,135 84,96 62,86"
      fill="#7C2D12"
      stroke="#451A03"
      strokeWidth="1"
    />
    <circle cx="80" cy="113" r="1.8" fill="#FBBF24" />
    <rect x="68" y="95" width="11" height="7" rx="2" fill="#FEF3C7" transform="skewY(25)" />

    <polygon
      points="128,116 160,101 160,74 128,89"
      fill="#BAE6FD"
      stroke="#0284C7"
      strokeWidth="1.4"
    />
    <line x1="144" y1="81" x2="144" y2="108" stroke="#FFFFFF" strokeWidth="1.3" />
    <line x1="128" y1="102" x2="160" y2="87" stroke="#FFFFFF" strokeWidth="1.3" />

    <ellipse cx="101" cy="147" rx="7" ry="4" fill="#B45309" />
    <circle cx="101" cy="140" r="6" fill="#22C55E" />
    <circle cx="142" cy="133" r="5" fill="#FB923C" />
    <circle cx="145" cy="129" r="3.5" fill="#FDBA74" />
  </svg>
);

export const Onboarding: React.FC<OnboardingProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showClaimModal, setShowClaimModal] = useState(false);
  const [ownerCode, setOwnerCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const codeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    ensureDeviceOwnerStorage();
  }, []);

  const trimmed = (name || '').trim();
  const isFormReady = trimmed.length >= 2 && gender !== null;

  const finalizeStart = (fxFlag: boolean, fxSlot: string | null) => {
    if (!gender) return;
    savePlayerIdentity(trimmed, gender);
    onStart(trimmed, gender, fxFlag, fxSlot);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missingName = trimmed.length < 2;
    const missingGender = !gender;

    if (missingName && missingGender) {
      setError('Isi nama dulu ya! + Pilih gender dulu ya!');
      return;
    }
    if (missingName) {
      setError('Isi nama dulu ya! (minimal 2 huruf)');
      return;
    }
    if (missingGender) {
      setError('Pilih gender dulu ya!');
      return;
    }

    setError(null);

    if (trimmed.toLowerCase() === 'faiz' && !isDeviceOwnerClaimed()) {
      setOwnerCode('');
      setCodeError(null);
      setShowClaimModal(true);
      return;
    }

    finalizeStart(false, null);
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender) return;
    const res = tryClaimDeviceOwner(trimmed, ownerCode);
    if (!res.ok) {
      setCodeError('Kode salah, coba lagi atau klik Lewati untuk main biasa.');
      return;
    }
    setShowClaimModal(false);
    finalizeStart(true, res.slotId);
  };

  const handleSkipClaim = () => {
    if (!gender) return;
    setShowClaimModal(false);
    finalizeStart(false, null);
  };

  return (
    <div
      className="h-full w-full overflow-y-auto overflow-x-hidden soft-scroll"
      style={{
        background:
          'linear-gradient(165deg, #BAE6FD 0%, #E0F2FE 40%, #FEF3C7 80%, #FDE68A 100%)',
      }}
    >
      <div className="min-h-full flex flex-col items-center justify-start sm:justify-center px-4 pt-6 pb-[260px]">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[400px] bg-white/95 rounded-[24px] border border-white p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_rgba(15,23,42,0.16)] page-enter-3d"
        >
          <div className="text-center space-y-1">
            <MiniKosMawar3D />

            <p className="text-[11px] font-extrabold tracking-[0.2em] text-slate-500 uppercase pt-1">
              SELAMAT DATANG DI
            </p>
            <h1 className="text-[26px] leading-tight font-black tracking-tight bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 bg-clip-text text-transparent">
              KEHIDUPAN GEN Z
            </h1>
            <p className="text-[11px] font-extrabold tracking-[0.28em] text-slate-500 uppercase">
              Simulator
            </p>
            <p className="text-sm font-extrabold text-[#1F2937] pt-0.5">
              Kisah Anak Kos Baru
            </p>
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 inline-block px-3 py-1 rounded-full border border-emerald-200/80">
              Kenalan dulu yuk!
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="player-name"
              className="block text-xs font-extrabold text-[#1F2937]"
            >
              Nama Panggilan Kamu
            </label>
            <div className="relative flex items-center">
              <span
                className="absolute left-3.5 text-lg pointer-events-none select-none"
                aria-hidden="true"
              >
                👤
              </span>
              <input
                ref={nameInputRef}
                id="player-name"
                type="text"
                maxLength={18}
                value={name}
                onFocus={() => {
                  setTimeout(() => {
                    nameInputRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }, 250);
                }}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Tulis nama panggilan kamu..."
                className="w-full h-12 pl-11 pr-4 rounded-2xl border border-slate-200 bg-white text-[#111827] text-sm font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F2937]">
              Pilih Karakter Kamu
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setGender('cowok');
                  if (error) setError(null);
                }}
                className={`relative rounded-2xl p-3.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-transform duration-150 border-2 ${
                  gender === 'cowok'
                    ? 'scale-[1.03] text-white border-sky-300 shadow-[0_6px_0_#1D4ED8]'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-50 shadow-[0_4px_0_#CBD5E1]'
                }`}
                style={
                  gender === 'cowok'
                    ? {
                        background:
                          'linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)',
                      }
                    : undefined
                }
              >
                {gender === 'cowok' && (
                  <span className="absolute top-2 right-2 text-xs leading-none">
                    ✅
                  </span>
                )}
                <span className="text-3xl leading-none">👦</span>
                <span className="text-sm font-extrabold tracking-tight">Cowok</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setGender('cewek');
                  if (error) setError(null);
                }}
                className={`relative rounded-2xl p-3.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-transform duration-150 border-2 ${
                  gender === 'cewek'
                    ? 'scale-[1.03] text-white border-pink-300 shadow-[0_6px_0_#BE185D]'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-50 shadow-[0_4px_0_#CBD5E1]'
                }`}
                style={
                  gender === 'cewek'
                    ? {
                        background:
                          'linear-gradient(135deg, #F472B6 0%, #DB2777 100%)',
                      }
                    : undefined
                }
              >
                {gender === 'cewek' && (
                  <span className="absolute top-2 right-2 text-xs leading-none">
                    ✅
                  </span>
                )}
                <span className="text-3xl leading-none">👧</span>
                <span className="text-sm font-extrabold tracking-tight">Cewek</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 text-xs font-extrabold px-3.5 py-2.5 rounded-2xl text-center pop-3d">
              {error}
            </div>
          )}

          <button
            type="submit"
            className={`w-full h-12 font-extrabold text-sm cursor-pointer ${
              isFormReady ? 'btn-3d-green' : 'btn-3d-gray text-slate-500'
            }`}
          >
            Masuk Kosan
          </button>

          <p className="text-[11px] text-center text-slate-500 leading-relaxed pt-0.5">
            Dengan masuk, kamu setuju untuk memulai kisah di KEHIDUPAN GEN Z - Simulator.
          </p>
        </form>
      </div>

      {showClaimModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[3px] flex items-center justify-center p-4">
          <form
            onSubmit={handleClaimSubmit}
            className="w-full max-w-[360px] glass-popup-3d p-5 space-y-3.5 pop-3d"
          >
            <div className="space-y-1">
              <h2 className="text-base font-extrabold title-3d">Halo {trimmed}!</h2>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Masukkan Kode Owner untuk klaim jadi owner (opsional)
              </p>
            </div>

            <input
              ref={codeInputRef}
              type="password"
              value={ownerCode}
              onFocus={() => {
                setTimeout(() => {
                  codeInputRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });
                }, 250);
              }}
              onChange={(e) => {
                setOwnerCode(e.target.value);
                if (codeError) setCodeError(null);
              }}
              placeholder="Masukkan kode owner..."
              autoFocus
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-[#1F2937] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />

            {codeError && (
              <p className="text-xs font-bold text-rose-600">{codeError}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleSkipClaim}
                className="h-11 btn-3d-gray text-xs font-bold cursor-pointer"
              >
                Lewati
              </button>
              <button
                type="submit"
                className="h-11 btn-3d-green text-xs font-extrabold cursor-pointer"
              >
                Buka
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const WelcomeBackScreen: React.FC<WelcomeBackProps> = ({
  state,
  onContinue,
  onSwitchAccount,
}) => {
  const [confirmSwitch, setConfirmSwitch] = useState(false);
  const housing = getHousing(state.housingLevel);
  const safeName = (state.playerName || '').trim() || 'Anak Kos';
  const isFemale = state.gender === 'cewek';

  return (
    <div
      className="h-full w-full overflow-y-auto overflow-x-hidden flex items-center justify-center p-4"
      style={{
        background:
          'linear-gradient(165deg, #BAE6FD 0%, #E0F2FE 40%, #FEF3C7 80%, #FDE68A 100%)',
      }}
    >
      <div className="w-full max-w-[390px] bg-white/95 rounded-[24px] border border-white p-6 space-y-5 text-center shadow-[0_14px_34px_rgba(15,23,42,0.16)] page-enter-3d">
        <MiniKosMawar3D />

        <div className="flex flex-col items-center space-y-2.5">
          <div
            className={`w-16 h-16 rounded-full text-3xl flex items-center justify-center border-4 border-white shadow-sm ${
              isFemale
                ? 'bg-pink-100 text-pink-700'
                : 'bg-sky-100 text-sky-700'
            }`}
          >
            {isFemale ? '👧' : '👦'}
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-pink-600">
              KEHIDUPAN GEN Z - Simulator
            </p>
            <h1 className="text-2xl font-extrabold text-[#111827]">
              Selamat Datang Lagi, {safeName}!
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
            <span>{isFemale ? '👧 Cewek' : '👦 Cowok'}</span>
            <span>·</span>
            <span>Hari {state.day}</span>
            <span>·</span>
            <span className="truncate max-w-[140px]">{housing.placeName}</span>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={onContinue}
            className="w-full h-12 btn-3d-green text-sm font-extrabold cursor-pointer"
          >
            Lanjut Main
          </button>

          {!confirmSwitch ? (
            <button
              type="button"
              onClick={() => setConfirmSwitch(true)}
              className="w-full h-11 btn-3d-gray text-xs font-extrabold text-slate-600 cursor-pointer"
            >
              Ganti Akun
            </button>
          ) : (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 space-y-2.5 pop-3d">
              <p className="text-xs font-bold text-rose-800">
                Hapus akun {safeName} dan kenalan ulang dari awal?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSwitch(false)}
                  className="h-9 btn-3d-gray text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={onSwitchAccount}
                  className="h-9 btn-3d-red text-xs font-extrabold cursor-pointer"
                >
                  Ya, Hapus Akun
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
